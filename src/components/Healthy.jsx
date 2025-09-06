import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getRecipes } from '../../features/recipes/recipeSlice';
import RecipeCard from '../Recipes/RecipeCard';

const Healthy = () => {
  const dispatch = useDispatch();
  const { recipes, loading, error } = useSelector((state) => state.recipes);

  useEffect(() => {
    dispatch(getRecipes('healthy'));
  }, [dispatch]);

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex flex-col lg:flex-row gap-6">
        <div className="lg:w-3/4">
          <h1 className="text-2xl font-bold mb-6">Здоровая еда</h1>
          {loading ? (
            <div className="text-center py-12 text-gray-500">Загрузка рецептов...</div>
          ) : error ? (
            <div className="text-red-500 text-center py-8">{error}</div>
          ) : recipes.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {recipes.map((recipe) => (
                <RecipeCard key={recipe.id} recipe={recipe} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500">Рецепты не найдены</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Healthy;