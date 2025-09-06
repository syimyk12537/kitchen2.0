import React, { useState } from "react";
import { FiPlus, FiMinus, FiShoppingCart } from "react-icons/fi";

const RecipeIngredients = ({ recipe, onAddToCart, getTranslatedText, t }) => {
  const [servings, setServings] = useState(1);
  const [ingredientPrices] = useState({});
  const [totalPrice, setTotalPrice] = useState(0);

  const calculateIngredientPrice = (ingredient) => {
    if (!ingredient || !ingredientPrices[ingredient.name]) return 0;
    const priceInfo = ingredientPrices[ingredient.name];
    const amount = parseFloat(ingredient.amount) || 0;
    return (amount * priceInfo.price) / (priceInfo.baseAmount || 1);
  };

  const adjustIngredientAmount = (amount) => {
    if (!amount) return "";
    const numericValue = parseFloat(amount);
    if (isNaN(numericValue)) return amount;
    return (numericValue * servings).toFixed(2);
  };

  return (
    <div className="mb-8">
      <h2 className="text-xl font-bold mb-4">{t('recipe_products')}</h2>

      <div className="flex items-center mb-4">
        <span className="mr-4">{t('portion')}:</span>
        <button
          onClick={() => setServings((prev) => Math.max(1, prev - 1))}
          className="p-2 bg-gray-200 rounded-l-lg hover:bg-gray-300 transition-colors"
        >
          <FiMinus />
        </button>
        <span className="px-4 bg-gray-100 min-w-[3rem] text-center">
          {servings}
        </span>
        <button
          onClick={() => setServings((prev) => prev + 1)}
          className="p-2 bg-gray-200 rounded-r-lg hover:bg-gray-300 transition-colors"
        >
          <FiPlus />
        </button>
      </div>

      <div className="space-y-2">
        <h3 className="font-medium">{t('for_dish')}</h3>
        <ul className="space-y-2">
          {recipe.ingredients?.map((ingredient, idx) => {
            const ingredientPrice = calculateIngredientPrice(ingredient) * servings;
            const hasPrice = ingredientPrice > 0;
            
            return (
              <li key={idx} className="flex justify-between items-center border-b pb-2">
                <div className="flex-1">
                  <span className="font-medium">
                    {getTranslatedText(ingredient.name)}
                  </span>
                  {ingredient.details && (
                    <span className="text-gray-500 text-sm ml-2">
                      ({getTranslatedText(ingredient.details)})
                    </span>
                  )}
                </div>
                <div className="text-right">
                  <div className="font-medium">
                    {adjustIngredientAmount(ingredient.amount)}{" "}
                    {getTranslatedText(ingredient.unit)}
                  </div>
                  <div className={`text-sm ${hasPrice ? 'text-green-600' : 'text-gray-400'}`}>
                    {hasPrice ? `${ingredientPrice.toFixed(2)} ${t('currency_rub')}` : t('price_not_available')}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
        <div className="flex justify-between items-center font-semibold">
          <span>{t('total')}:</span>
          <span className="text-green-700 text-lg">
            {totalPrice.toFixed(2)} {t('currency_rub')}
          </span>
        </div>
      </div>

      <button
        onClick={() => onAddToCart(totalPrice, servings)}
        disabled={totalPrice === 0}
        className="mt-6 w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white py-3 px-4 rounded-lg flex items-center justify-center transition-colors"
      >
        <FiShoppingCart className="mr-2" />
        {totalPrice > 0 ? `${t('order_for')} ${totalPrice.toFixed(2)} ${t('currency_rub')}` : t('not_available_for_order')}
      </button>
    </div>
  );
};

export default RecipeIngredients;