import React, { useState } from "react";
import { FiClock } from "react-icons/fi";

const RecipeSteps = ({ recipe, getTranslatedText, t }) => {
  const [activeStep, setActiveStep] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  return (
    <div className="mb-8">
      <h2 className="text-xl font-bold mb-4">{t('step_by_step_recipe')}</h2>

      <div className="bg-gray-100 p-4 rounded-lg mb-4">
        <h3 className="font-medium mb-2">{t('prepare')}</h3>
        <p>
          {getTranslatedText(recipe.prepNotes) || t('prepare_ingredients')}
        </p>
      </div>

      <button
        onClick={() => setTimerActive(!timerActive)}
        className="mb-4 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg flex items-center transition-colors"
      >
        <FiClock className="mr-2" />
        {timerActive
          ? `${t('timer')}: ${formatTime(timerSeconds)}`
          : t('start_cooking')}
      </button>

      {recipe.steps?.map((step, idx) => (
        <div
          key={idx}
          className={`mb-6 p-4 rounded-lg ${
            activeStep === idx
              ? "bg-blue-50 border-l-4 border-blue-500"
              : "bg-gray-50"
          }`}
        >
          <h3 className="font-bold mb-2">{t('step')} {idx + 1}</h3>
          <p className="mb-3">{getTranslatedText(step.description)}</p>
          {step.image && (
            <img
              src={getTranslatedText(step.image)}
              alt={`${t('step')} ${idx + 1}`}
              className="w-full rounded-lg mb-3"
            />
          )}
          {step.video && (
            <div className="mb-3 relative">
              <div className="relative w-full max-w-md aspect-video bg-black rounded-lg overflow-hidden">
                <iframe
                  src={step.video}
                  className="w-full h-full"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title={`${t('step_video')} ${idx + 1}`}
                ></iframe>
              </div>
            </div>
          )}
          <button
            onClick={() => setActiveStep(idx)}
            className="text-blue-600 hover:text-blue-800 text-sm"
          >
            {activeStep === idx ? t('current_step') : t('go_to_step')}
          </button>
        </div>
      ))}
    </div>
  );
};

export default RecipeSteps;