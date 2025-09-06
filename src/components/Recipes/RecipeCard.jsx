import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FiClock, FiHeart } from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { toggleFavorite } from "../../features/recipes/recipeSlice";
import { useTranslation } from "react-i18next";
import "./RecipeCard.css";

const RecipeCard = ({ recipe = {} }) => {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const { user } = useSelector((state) => state.auth) || {};
  const { favorites = [] } = useSelector((state) => state.recipes) || {};
  const { i18n } = useTranslation();
  const [imageLoaded, setImageLoaded] = useState(false);

  const lang = i18n.language || "ru";
  const isFavorite = favorites.includes(recipe?.id);
  const defaultImage = "/images/recipe-placeholder.jpg";

  const getLocalizedText = (field, defaultValue = "") => {
    if (!recipe || !recipe[field]) return defaultValue;

    if (typeof recipe[field] === "string") return recipe[field];

    return (
      recipe[field][lang] ||
      recipe[field].ru ||
      recipe[field].en ||
      Object.values(recipe[field])[0] ||
      defaultValue
    );
  };

  const handleFavorite = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      // Здесь можно добавить уведомление о необходимости авторизации
      return;
    }

    try {
      await dispatch(
        toggleFavorite({
          userId: user.uid,
          recipeId: recipe.id,
        })
      ).unwrap();
    } catch (error) {
      console.error("Favorite error:", error);
    }
  };

  const handleImageLoad = () => {
    setImageLoaded(true);
  };

  if (!recipe?.id) return null;

  return (
    <div className="recipe-card bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 h-full flex flex-col transform hover:-translate-y-1">
      <Link to={`/recipes/${recipe.id}`} className="relative block overflow-hidden">
        <div className="image-container">
          <img
            src={recipe.image || defaultImage}
            alt={getLocalizedText("title", t('recipe'))}
            className={`w-full h-48 object-cover transition-opacity duration-500 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
            onLoad={handleImageLoad}
            onError={(e) => {
              e.target.src = defaultImage;
              setImageLoaded(true);
            }}
          />
          {!imageLoaded && (
            <div className="absolute inset-0 bg-gray-200 animate-pulse flex items-center justify-center">
              <div className="loader"></div>
            </div>
          )}
        </div>

        <div className="absolute bottom-1 right-1 bg-black/70 text-white px-2 py-1 rounded-md text-sm flex items-center transition-all duration-300 transform hover:scale-105">
          <FiClock className="mr-1" />
          {recipe.cookingTime || "?"} {t('min')}
        </div>

        <div className="absolute bottom-1 left-1 bg-amber-500 text-white px-2 py-1 rounded-md text-sm transition-all duration-300 transform hover:scale-105">
          {t('recipe')}
        </div>

        <button
          onClick={handleFavorite}
          className={`favorite-btn absolute top-2 right-2 p-2 rounded-full transition-all duration-300 ${
            isFavorite
              ? "bg-red-500 text-white hover:bg-red-600 scale-110"
              : "bg-white/90 text-gray-700 hover:bg-rose-50"
          }`}
          aria-label={isFavorite ? t('remove_from_favorites') : t('add_to_favorites')}
        >
          <FiHeart className={`${isFavorite ? "fill-current animate-pulse" : ""}`} />
        </button>
      </Link>

      <div className="p-4 flex flex-col flex-grow">
        <Link
          to={`/recipes/${recipe.id}`}
          className="hover:text-red-600 flex-grow transition-colors duration-300"
        >
          <h3 className="font-bold text-lg mb-2 line-clamp-2 transition-all duration-300 hover:translate-x-1">
            {getLocalizedText("title", t('recipe_title'))}
          </h3>
          <p className="text-gray-600 text-sm mb-3 line-clamp-3 transition-all duration-300 hover:translate-x-1">
            {getLocalizedText("description", t('no_description'))}
          </p>
        </Link>
      </div>
    </div>
  );
};

export default React.memo(RecipeCard);