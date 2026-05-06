import React, { useState } from 'react';
import Step1BasicInfo from "../components/Step1BasicInfo";
import Step2Curriculum from "../components/Step2Curriculum";
import Step3Pricing from "../components/Step3Pricing";
import Step4Publish from "../components/Step4Publish";

interface CreateCourseProps {
    onExit: () => void;
}

export const CreateCourse: React.FC<CreateCourseProps> = ({ onExit }) => {
    const [step, setStep] = useState(1);

    const nextStep = () => setStep(s => Math.min(s + 1, 4));
    const prevStep = () => setStep(s => Math.max(s - 1, 1));

    if (step === 1) return <Step1BasicInfo onNext={nextStep} onExit={onExit} />;
    if (step === 2) return <Step2Curriculum onNext={nextStep} onBack={prevStep} onExit={onExit} />;
    if (step === 3) return <Step3Pricing onNext={nextStep} onBack={prevStep} onExit={onExit} />;
    if (step === 4) return <Step4Publish onBack={prevStep} onExit={onExit} />;

    return null;
};
