const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src/features/course-editor/pages/CreateCourse.tsx');
const content = fs.readFileSync(filePath, 'utf8');

const step1Match = content.match(/const Step1BasicInfo[\s\S]*?(?=\nconst Step2Curriculum)/);
const step2Match = content.match(/const Step2Curriculum[\s\S]*?(?=\nconst Step3Pricing)/);
const step3Match = content.match(/const Step3Pricing[\s\S]*?(?=\nconst Step4Publish)/);
const step4Match = content.match(/const Step4Publish[\s\S]*?(?=\nexport const CreateCourse)/);
const mainMatch = content.match(/export const CreateCourse[\s\S]*?$/);

const componentsDir = path.join(__dirname, 'src/features/course-editor/components');
if (!fs.existsSync(componentsDir)) fs.mkdirSync(componentsDir, { recursive: true });

fs.writeFileSync(path.join(componentsDir, 'Step1BasicInfo.tsx'), `import React from 'react';\n\n${step1Match[0]}\n\nexport default Step1BasicInfo;`);
fs.writeFileSync(path.join(componentsDir, 'Step2Curriculum.tsx'), `import React from 'react';\n\n${step2Match[0]}\n\nexport default Step2Curriculum;`);
fs.writeFileSync(path.join(componentsDir, 'Step3Pricing.tsx'), `import React from 'react';\n\n${step3Match[0]}\n\nexport default Step3Pricing;`);
fs.writeFileSync(path.join(componentsDir, 'Step4Publish.tsx'), `import React from 'react';\n\n${step4Match[0]}\n\nexport default Step4Publish;`);

const mainContent = `import React, { useState } from 'react';
import Step1BasicInfo from '../components/Step1BasicInfo';
import Step2Curriculum from '../components/Step2Curriculum';
import Step3Pricing from '../components/Step3Pricing';
import Step4Publish from '../components/Step4Publish';

interface CreateCourseProps {
    onExit: () => void;
}

${mainMatch[0]}`;

fs.writeFileSync(filePath, mainContent);
console.log('Successfully split CreateCourse.tsx');
