import React, { useState } from "react";
import { Button } from "./button";
import { Progress } from "./progress";
import { useLanguage } from "@/contexts/language-context";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface Step {
  id: string;
  title: string;
  component: React.ComponentType<any>;
}

interface MultiStepFormProps {
  steps: Step[];
  onSubmit: (data: any) => void;
  initialData?: any;
}

export function MultiStepForm({ steps, onSubmit, initialData = {} }: MultiStepFormProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState(initialData);
  const { t } = useLanguage();

  const updateFormData = (stepData: any) => {
    setFormData({ ...formData, ...stepData });
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = () => {
    onSubmit(formData);
  };

  const progressPercentage = ((currentStep + 1) / steps.length) * 100;
  const CurrentStepComponent = steps[currentStep]?.component;

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Progress Header */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-muted-foreground mb-2">
          <span>
            Section {currentStep + 1} of {steps.length}
          </span>
          <span>{Math.round(progressPercentage)}% Complete</span>
        </div>
        <Progress value={progressPercentage} className="h-2" />
      </div>

      {/* Current Step */}
      <div className="mb-8">
        {CurrentStepComponent && (
          <CurrentStepComponent
            data={formData}
            onDataChange={updateFormData}
          />
        )}
      </div>

      {/* Navigation */}
      <div className="flex justify-between items-center pt-6 border-t">
        <Button
          type="button"
          variant="outline"
          onClick={prevStep}
          disabled={currentStep === 0}
          data-testid="button-prev-step"
        >
          <ChevronLeft className="w-4 h-4 mr-2" />
          Previous
        </Button>

        <div className="text-sm text-muted-foreground">
          Step {currentStep + 1}: {t(steps[currentStep]?.title)}
        </div>

        {currentStep === steps.length - 1 ? (
          <Button 
            onClick={handleSubmit}
            data-testid="button-submit-form"
          >
            {t("submit")}
          </Button>
        ) : (
          <Button 
            onClick={nextStep}
            data-testid="button-next-step"
          >
            Next
            <ChevronRight className="w-4 h-4 ml-2" />
          </Button>
        )}
      </div>
    </div>
  );
}
