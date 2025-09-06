import React from "react";
import { Link } from "react-router-dom";

const SimilarRecipes = ({ similarRecipes, getTranslatedText, t }) => {
  if (similarRecipes.length === 0) return null;

  return (
    <div className="bg-white rounded-xl shadow-md p-6 mb-6">
      <h2 className="text-xl font-bold mb-4">{t('similar_recipes')}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {similarRecipes.map((similarRecipe) => {
          const similarPrice = similarRecipe.price || 0;
          return (
            <Link
              key={similarRecipe.id}
              to={`/recipes/${similarRecipe.id}`}
              className="flex flex-col bg-gray-50 rounded-lg p-4 hover:shadow-lg transition-shadow group relative"
            >
              {similarPrice > 0 && (
                <div className="absolute top-2 right-2 bg-green-600 text-white px-2 py-1 rounded-full text-sm font-semibold">
                  {similarPrice} {t('currency_rub')}
                </div>
              )}
              <img
                src={getTranslatedText(similarRecipe.image)}
                alt={getTranslatedText(similarRecipe.title)}
                className="w-full h-32 object-cover rounded-lg mb-3"
              />
              <h3 className="font-medium text-center group-hover:text-red-600 mb-1 line-clamp-2">
                {getTranslatedText(similarRecipe.title)}
              </h3>
              <p className="text-sm text-gray-500 text-center">
                {similarRecipe.cookingTime} {t('min')} • {similarRecipe.rating || 0} ★
              </p>
              {similarPrice === 0 && (
                <p className="text-xs text-gray-400 text-center mt-1">
                  {t('price_not_available')}
                </p>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default SimilarRecipes;