import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  getBreakfast,
  getLunch,
  getDinner,
  getHealthyFood,
  getSnacks,
  getDessert
} from '../../features/recipes/recipeSlice';
import RecipeCard from './RecipeCard';
import mealCategories from '../../utils/meal-categories';

const CategoryRecipes = ({ category }) => {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const { 
    breakfast = [], 
    lunch = [], 
    dinner = [], 
    healthyFood = [], 
    snacks = [], 
    dessert = [],
    status, 
    error 
  } = useSelector((state) => state.recipes);

  useEffect(() => {
    switch(category) {
      case 'breakfast':
        dispatch(getBreakfast());
        break;
      case 'lunch':
        dispatch(getLunch());
        break;
      case 'dinner':
        dispatch(getDinner());
        break;
      case 'healthy':
        dispatch(getHealthyFood());
        break;
      case 'snacks':
        dispatch(getSnacks());
        break;
      case 'dessert':
        dispatch(getDessert());
        break;
      default:
        break;
    }
  }, [dispatch, category]);

  const getCurrentRecipes = () => {
    switch(category) {
      case 'breakfast': return breakfast;
      case 'lunch': return lunch;
      case 'dinner': return dinner;
      case 'healthy': return healthyFood;
      case 'snacks': return snacks;
      case 'dessert': return dessert;
      default: return [];
    }
  };

  const currentRecipes = getCurrentRecipes();
  const categoryName = mealCategories.find(c => c.id === category)?.name || category;

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex flex-col lg:flex-row gap-9">
        <main className="lg:w-5/5 w-full">
          <header className="mb-6">
            <Link to="/recipes" className="text-red-600 hover:underline flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
              </svg>
              {t('all_categories')}
            </Link>
            <h1 className="text-3xl font-bold mt-2">{categoryName}</h1>
          </header>

          {status === 'loading' ? (
            <div className="text-center py-12 text-gray-500">{t('loading_recipes')}</div>
          ) : error ? (
            <div className="text-red-500 text-center py-8">{error}</div>
          ) : currentRecipes.length > 0 ? (
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {currentRecipes.map((recipe) => (
                <RecipeCard key={recipe.id} recipe={recipe} />
              ))}
            </section>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500 mb-4">{t('no_recipes_found')}</p>
              <Link to="/recipes" className="text-red-600 hover:underline">
                {t('back_to_all_recipes')}
              </Link>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default CategoryRecipes;