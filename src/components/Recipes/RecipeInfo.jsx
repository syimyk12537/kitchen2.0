import React, { useState, useEffect } from "react";
import { FiDollarSign, FiInfo } from "react-icons/fi";
import { db } from "../../firebase/config";
import { collection, query, getDocs } from "firebase/firestore";

const RecipeInfo = ({ recipe, getTranslatedText, t }) => {
  const [ingredientPrices, setIngredientPrices] = useState({});
  const [totalPrice, setTotalPrice] = useState(0);
  const [priceLoading, setPriceLoading] = useState(true);

  const calculateIngredientPrice = (ingredient) => {
    if (!ingredient || !ingredientPrices[ingredient.name]) return 0;
    
    const priceInfo = ingredientPrices[ingredient.name];
    const amount = parseFloat(ingredient.amount) || 0;
    const unit = (ingredient.unit || '').toLowerCase();
    
    let convertedAmount = amount;
    if (unit === 'кг' && priceInfo.unit === 'г') {
      convertedAmount = amount * 1000;
    } else if (unit === 'г' && priceInfo.unit === 'кг') {
      convertedAmount = amount / 1000;
    } else if (unit === 'л' && priceInfo.unit === 'мл') {
      convertedAmount = amount * 1000;
    } else if (unit === 'мл' && priceInfo.unit === 'л') {
      convertedAmount = amount / 1000;
    } else if (unit === 'шт' && priceInfo.unit === 'уп') {
      convertedAmount = amount * (priceInfo.itemsPerPack || 1);
    }
    
    return (convertedAmount * priceInfo.price) / (priceInfo.baseAmount || 1);
  };

  useEffect(() => {
    const fetchIngredientPrices = async () => {
      if (!recipe?.ingredients) return;
      
      try {
        setPriceLoading(true);
        const prices = {};
        const ingredientNames = recipe.ingredients.map(ing => 
          getTranslatedText(ing.name).toLowerCase().trim()
        );

        const ingredientsQuery = query(collection(db, "ingredients"));
        const querySnapshot = await getDocs(ingredientsQuery);
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          const ingredientName = data.name.toLowerCase().trim();
          if (ingredientNames.includes(ingredientName)) {
            prices[getTranslatedText(ingredientName)] = {
              price: data.price || 0,
              unit: data.unit || 'шт',
              baseAmount: data.baseAmount || 1,
              itemsPerPack: data.itemsPerPack || 1
            };
          }
        });
        
        setIngredientPrices(prices);
      } catch (err) {
        console.error(t('price_load_error'), err);
      } finally {
        setPriceLoading(false);
      }
    };

    if (recipe) {
      fetchIngredientPrices();
    }
  }, [recipe, t]);

  useEffect(() => {
    if (!recipe?.ingredients) return;

    let total = 0;
    
    if (recipe.price) {
      total = recipe.price;
    } else {
      recipe.ingredients.forEach(ingredient => {
        total += calculateIngredientPrice(ingredient);
      });
    }
    
    setTotalPrice(total);
  }, [recipe, ingredientPrices]);

  return (
    <>
      <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-green-800 mb-2">
              {t('dish_cost')}
            </h3>
            <p className="text-2xl font-bold text-green-700">
              {totalPrice.toFixed(2)} {t('currency_rub')}
            </p>
            {recipe.price && (
              <p className="text-xs text-green-500 mt-1">
                {t('fixed_price_per_portion')}: {(recipe.price).toFixed(2)} {t('currency_rub')}
              </p>
            )}
          </div>
          <FiDollarSign className="text-green-600 text-3xl" />
        </div>
        {priceLoading && (
          <div className="mt-2 text-xs text-gray-500 flex items-center">
            <FiInfo className="mr-1" />
            {t('calculating_cost')}
          </div>
        )}
      </div>

      <div className="bg-gray-100 rounded-lg p-4 mb-6 grid grid-cols-2 md:grid-cols-4 gap-4">
        <div>
          <div className="text-gray-600 font-medium">
            {t('ready_in')}
          </div>
          <div>{getTranslatedText(recipe.cookingTime)} {t('min')}</div>
        </div>
        <div>
          <div className="text-gray-600 font-medium">{t('kitchen_time')}</div>
          <div>{getTranslatedText(recipe.prepTime)} {t('min')}</div>
        </div>
        <div>
          <div className="text-gray-600 font-medium">{t('difficulty')}</div>
          <div>{getTranslatedText(recipe.difficulty) || t('medium')}</div>
        </div>
        <div>
          <div className="text-gray-600 font-medium">{t('cuisine')}</div>
          <div>
            {getTranslatedText(recipe.cuisine) || t('international')}
          </div>
        </div>
      </div>

      {recipe.allergens && recipe.allergens.length > 0 && (
        <div className="bg-yellow-50 p-4 rounded-lg mb-6 border border-yellow-200">
          <h3 className="font-semibold text-yellow-800 mb-2">
            {t('common_allergen')}
          </h3>
          <p className="text-yellow-700">
            {getTranslatedText(recipe.allergens).join(", ")}. {t('allergen_warning')}
          </p>
        </div>
      )}

      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-gray-100 p-3 rounded-lg text-center">
          <div className="font-semibold">{t('calories')}</div>
          <div>{recipe.nutrition?.calories || "-"} {t('kcal')}</div>
        </div>
        <div className="bg-gray-100 p-3 rounded-lg text-center">
          <div className="font-semibold">{t('protein')}</div>
          <div>{recipe.nutrition?.protein || "-"} {t('g')}</div>
        </div>
        <div className="bg-gray-100 p-3 rounded-lg text-center">
          <div className="font-semibold">{t('fat')}</div>
          <div>{recipe.nutrition?.fat || "-"} {t('g')}</div>
        </div>
        <div className="bg-gray-100 p-3 rounded-lg text-center">
          <div className="font-semibold">{t('carbs')}</div>
          <div>{recipe.nutrition?.carbs || "-"} {t('g')}</div>
        </div>
      </div>
    </>
  );
};

export default RecipeInfo;