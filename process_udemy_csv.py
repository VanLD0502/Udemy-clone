import csv
import json
import sys
import re

def slugify(text):
    text = str(text).lower()
    text = re.sub(r'[^a-z0-9]+', '-', text)
    return text.strip('-')

def parse_curriculum(curr_str):
    items = [x.strip() for x in str(curr_str).split(',') if x.strip()]
    chapters = []
    current_chapter = None
    
    for item in items:
        is_chapter = False
        lower_item = item.lower()
        if not current_chapter:
            is_chapter = True
        elif len(item) < 60 and any(kw in lower_item for kw in ['section', 'overview', 'introduction', 'part', 'chapter', 'module']):
            is_chapter = True
        elif len(current_chapter['lectures']) >= 8:
            is_chapter = True # Max 8 lectures per chapter
            
        if is_chapter:
            # If the item is marked as a chapter but it's very long, probably not a clean chapter name, just truncate
            chap_title = item if len(item) < 80 else item[:77] + "..."
            current_chapter = {"title": chap_title, "lectures": []}
            chapters.append(current_chapter)
        else:
            current_chapter["lectures"].append({"title": item, "duration": 300}) # default 5 mins
            
    # Usually Udemy chapters have an intro lecture with the same name. We just keep it simple.
    return [c for c in chapters if len(c['lectures']) > 0]

csv.field_size_limit(sys.maxsize)

target_categories = ["Design", "Development", "Business", "IT & Software", "Marketing", "Health & Fitness"]
target_categories_lower = [c.lower() for c in target_categories]

results = []

try:
    with open('udemy_courses.csv', 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            cat = row.get('category', '').strip()
            cat_lower = cat.lower()
            
            matched_cat = None
            for t, t_lower in zip(target_categories, target_categories_lower):
                if cat_lower == t_lower or (t_lower == 'business' and cat_lower == 'bussiness'): # Handle potential typos
                    matched_cat = t
                    break
                    
            if not matched_cat:
                continue
                
            is_paid = str(row.get('is_paid', '')).lower() == 'true'
            level_str = row.get('instructional_level', '')
            if "All Levels" in level_str:
                level = "AllLevels"
            elif "Beginner" in level_str:
                level = "Beginner"
            elif "Intermediate" in level_str:
                level = "Intermediate"
            elif "Advanced" in level_str:
                level = "Advanced"
            else:
                level = "Beginner"
                
            title = row.get('title', '')
            subtitle = row.get('headline', '')
            if not subtitle:
                subtitle = "Learn " + title
            
            # Parse objectives into a list of strings
            objs_raw = row.get('objectives', '')
            if objs_raw:
                # Split by newlines or '|' characters often found in CSVs
                obj_list = [o.strip() for o in re.split(r'[\r\n|]+', objs_raw) if o.strip()]
                # If it's still a single huge block, try splitting by sentences
                if len(obj_list) <= 1:
                    obj_list = [o.strip() for o in re.split(r'(?<=[.!?])\s+', objs_raw) if o.strip()]
            else:
                obj_list = ["Master the fundamentals of " + matched_cat]

            course = {
                "title": title,
                "slug": slugify(title),
                "subtitle": subtitle,
                "what_you_will_learn": obj_list,
                "description": "A comprehensive course to master " + matched_cat,
                "rating": float(row.get('rating', 0)),
                "num_reviews": int(row.get('num_reviews', 0)),
                "is_paid": is_paid,
                "category": matched_cat,
                "level": level,
                "chapters": parse_curriculum(row.get('curriculum', ''))
            }
            
            # Avoid courses with 0 chapters naturally
            if len(course['chapters']) > 0:
                results.append(course)
                
            if len(results) >= 200:
                break

    out_path = 'ELearningLevelMax/ELearning.Infrastructure/SeedData/udemy_seed.json'
    with open(out_path, 'w', encoding='utf-8') as f:
        json.dump(results, f, ensure_ascii=False, indent=2)

    print(f"Success! Generated {len(results)} courses in {out_path}")
except Exception as e:
    print(f"Error occurred: {e}")
