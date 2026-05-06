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
    { from: /from ['"](\.\.\/)+ui\/(.*)['"]/g, to: 'from "@/shared/components/ui/$2"' },
    { from: /from ['"](\.\.\/)+Layouts\/(.*)['"]/g, to: 'from "@/shared/components/layouts/$2"' },
    { from: /from ['"](\.\.\/)+Utils\/(.*)['"]/g, to: 'from "@/components/Utils/$2"' },
    { from: /from ['"](\.\.\/)+services\/(.*)['"]/g, to: 'from "@/services/$2"' },
    { from: /from ['"](\.\.\/)+stores\/(.*)['"]/g, to: 'from "@/stores/$2"' },
    { from: /from ['"](\.\.\/)+types\/(.*)['"]/g, to: 'from "@/types/$2"' },
    { from: /from ['"](\.\.\/)+hooks\/(.*)['"]/g, to: 'from "@/shared/hooks/$2"' },
    { from: /from ['"](\.\.\/)+lib\/(.*)['"]/g, to: 'from "@/shared/lib/$2"' },
    { from: /from ['"](\.\.\/)+contexts\/(.*)['"]/g, to: 'from "@/shared/contexts/$2"' },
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
