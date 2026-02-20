const fs = require('fs');
const execSync = require('child_process').execSync;

try {
    const files = execSync('grep -rl "from \'@mui/icons-material\'" src').toString().trim().split('\n');

    for (const file of files) {
        if (!file) continue;
        let content = fs.readFileSync(file, 'utf8');
        let modified = false;

        content = content.replace(/import\s+{([^}]+)}\s+from\s+'@mui\/icons-material'/g, (match, p1) => {
            modified = true;
            let newImports = p1.split(',').map(line => {
                let trimmed = line.trim();
                let beforeComment = trimmed;
                let comment = '';

                // Keep inline comments if any
                if (trimmed.includes('//')) {
                    const idx = trimmed.indexOf('//');
                    beforeComment = trimmed.substring(0, idx).trim();
                    comment = ' ' + trimmed.substring(idx);
                }

                if (!beforeComment) return line;

                if (beforeComment.includes(' as ')) {
                    const parts = beforeComment.split(' as ');
                    const baseIcon = parts[0].trim();
                    const alias = parts[1].trim();
                    if (!baseIcon.endsWith('Rounded')) {
                        return `${baseIcon}Rounded as ${alias}` + comment;
                    }
                    return line;
                } else {
                    if (!beforeComment.endsWith('Rounded')) {
                        return `${beforeComment}Rounded as ${beforeComment}` + comment;
                    }
                    return line;
                }
            }).join(', ');
            return `import { ${newImports} } from '@mui/icons-material'`;
        });

        if (modified) {
            fs.writeFileSync(file, content, 'utf8');
            console.log(`Updated icons in ${file}`);
        }
    }
} catch (e) {
    console.error("Error running script:", e);
}
