import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { fetchFavorites, toggleFavorite, fetchAllRecipes } from '../../features/recipes/recipeSlice';
import RecipeCard from '../Recipes/RecipeCard';

const Favorites = () => {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const { user } = useSelector(state => state.auth);
  const { 
    favorites = [], 
    status, 
    error,
    allRecipes = []
  } = useSelector(state => state.recipes);

  useEffect(() => {
    if (user?.uid) {
      dispatch(fetchFavorites(user.uid));
      dispatch(fetchAllRecipes());
    }
  }, [dispatch, user]);

  const favoriteRecipes = allRecipes.filter(recipe => 
    recipe?.id && favorites?.includes(recipe.id)
  );

  const handleToggleFavorite = (recipeId) => {
    if (user?.uid) {
      dispatch(toggleFavorite({ userId: user.uid, recipeId }));
    }
  };

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <p className="text-gray-500 mb-4">{t('login_to_view_favorites')}</p>
        <Link to="/login" className="text-red-600 hover:underline">
          {t('login')}
        </Link>
      </div>
    );
  }

  if (status === 'loading') {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">{t('favorites')}</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-gray-100 rounded-lg h-64 animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8 text-center text-red-500">
        <h1 className="text-3xl font-bold mb-6">{t('favorites')}</h1>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">{t('favorites')}</h1>
      
      {favoriteRecipes.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {favoriteRecipes.map(recipe => (
            <RecipeCard 
              key={recipe.id} 
              recipe={recipe} 
              isFavorite={true}
              onToggleFavorite={handleToggleFavorite}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">{t('no_favorites')}</p>
          <Link to="/recipes" className="text-red-600 hover:underline">
            {t('find_recipes')}
          </Link>
        </div>
      )}
    </div>
  );
};

export default Favorites;