const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
    fs.readdirSync(dir).forEach(f => {
        let dirPath = path.join(dir, f);
        let isDirectory = fs.statSync(dirPath).isDirectory();
        isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
    });
}

const replacements = [
    { from: /from ['"]\.\.\/components\/Admin\/(.*)['"]/g, to: 'from "../components/$1"' },
    { from: /from ['"]\.\.\/components\/Course\/(.*)['"]/g, to: 'from "../components/$1"' },
    { from: /from ['"]\.\.\/components\/CourseEdit\/(.*)['"]/g, to: 'from "../components/$1"' },
    { from: /from ['"]\.\.\/components\/Instructor\/(.*)['"]/g, to: 'from "../components/$1"' },
    { from: /from ['"]\.\.\/components\/Cart\/(.*)['"]/g, to: 'from "../components/$1"' },
    { from: /from ['"]\.\.\/components\/Quiz\/(.*)['"]/g, to: 'from "../components/$1"' },
    { from: /from ['"]\.\.\/components\/(.*)['"]/g, to: 'from "@/components/$1"' },
    { from: /from ['"]\.\.\/\.\.\/components\/(.*)['"]/g, to: 'from "@/components/$1"' }
];

walkDir(path.join(__dirname, 'src/features'), (filePath) => {
    if (filePath.endsWith('.ts') || filePath.endsWith('.tsx')) {
        let content = fs.readFileSync(filePath, 'utf8');
        let modified = false;
        
        replacements.forEach(r => {
            if (r.from.test(content)) {
                content = content.replace(r.from, r.to);
                modified = true;
            }
        });
        
        if (modified) {
            fs.writeFileSync(filePath, content);
            console.log('Fixed imports in', filePath);
        }
    }
});
