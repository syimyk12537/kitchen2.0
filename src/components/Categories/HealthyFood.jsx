import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { getHealthyFood } from "../../features/recipes/recipeSlice";
import RecipeCard from "../Recipes/RecipeCard";

const HealthyFood = () => {
  const dispatch = useDispatch();
  const { healthyFood, status, error } = useSelector((state) => state.recipes);
  const { t } = useTranslation();

  useEffect(() => {
    dispatch(getHealthyFood());
  }, [dispatch]);

  return (
    <div className="w-full">
      <div className="w-full relative" style={{ height: "8.5rem" }}>
        <div className="absolute inset-0 w-full h-full flex items-center justify-center overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1490645935967-10de6ba17061?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80"
            alt={t('healthy_food')}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-opacity-40 flex items-center justify-center">
            <h1 className="text-white text-3xl font-bold">{t('healthy_food')}</h1>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="lg:w-4/4 w-full">
            {status === "loading" ? (
              <div className="text-center py-12 text-gray-500">
                {t('loading_recipes')}
              </div>
            ) : error ? (
              <div className="text-red-500 text-center py-8">{error}</div>
            ) : healthyFood.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {healthyFood.map((recipe) => (
                  <RecipeCard key={recipe.id} recipe={recipe} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-500">{t('no_recipes_found')}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HealthyFood;