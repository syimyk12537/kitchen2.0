import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  getBreakfast,
  getLunch,
  getDinner,
  getHealthyFood,
  getSnacks,
  getDessert,
  fetchAllRecipes
} from '../../features/recipes/recipeSlice';

import RecipeCard from './RecipeCard';
import mealCategories from '../../utils/meal-categories';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';

const Recipes = () => {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const { 
    allRecipes = [],
    status, 
    error 
  } = useSelector((state) => state.recipes);

  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const loadingRef = useRef(false);

  const RECIPES_PER_PAGE = 6;

  useEffect(() => {
    dispatch(fetchAllRecipes());
    dispatch(getBreakfast());
    dispatch(getLunch());
    dispatch(getDinner());
    dispatch(getHealthyFood());
    dispatch(getSnacks());
    dispatch(getDessert());
  }, [dispatch]);

  useEffect(() => {
    setPage(1);
    setHasMore(true);
  }, [allRecipes.length]);

  const handleScroll = useCallback(() => {
    if (loadingRef.current || status === 'loading' || !hasMore || allRecipes.length === 0) return;
    
    const scrollTop = document.documentElement.scrollTop;
    const windowHeight = window.innerHeight;
    const documentHeight = document.documentElement.offsetHeight;
    
    if (scrollTop + windowHeight >= documentHeight - 200) {
      loadingRef.current = true;
      
      if (page * RECIPES_PER_PAGE < allRecipes.length) {
        setPage(prevPage => prevPage + 1);
      } else {
        setHasMore(false);
      }
      
      setTimeout(() => {
        loadingRef.current = false;
      }, 500);
    }
  }, [status, hasMore, page, allRecipes.length]);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  const visibleRecipes = allRecipes.slice(0, page * RECIPES_PER_PAGE);
  const bestRecipes = allRecipes.filter(recipe => recipe.rating >= 4).slice(0, 6);
  const videoRecipes = allRecipes.filter(recipe => recipe.video).slice(0, 6);

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex flex-col lg:flex-row gap-9">
        <main className="lg:w-5/5 w-full">

          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6">{t('recipe_categories')}</h2>
            <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-3 gap-5 sm:gap-6">
              {mealCategories.map(cat => (
                <Link 
                  key={cat.id} 
                  to={`/recipes/${cat.id}`}
                  className="group block overflow-hidden rounded-xl shadow-md hover:shadow-xl transition duration-300 transform hover:-translate-y-1"
                >
                  <div className="relative w-full h-28 xs:h-24 sm:h-28 md:h-32 lg:h-36 xl:h-40">
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                    <div className="absolute inset-0 bg-opacity-30 flex items-end justify-center p-1 xs:p-2 sm:p-3">
                      <h3 className="text-black text-xs xs:text-sm sm:text-base font-bold text-center">
                        {cat.name}
                      </h3>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6">{t('your_best_recipes')}</h2>
            {bestRecipes.length > 0 ? (
              <Swiper
                modules={[Navigation]}
                spaceBetween={20}
                slidesPerView={1.2}
                navigation
                breakpoints={{
                  640: { slidesPerView: 2.2 },
                  768: { slidesPerView: 2.5 },
                  1024: { slidesPerView: 3 }
                }}
                className="relative"
              >
                {bestRecipes.map(recipe => (
                  <SwiperSlide key={recipe.id}>
                    <RecipeCard recipe={recipe} />
                  </SwiperSlide>
                ))}
              </Swiper>
            ) : (
              <p className="text-gray-500">{t('no_best_recipes')}</p>
            )}
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6">{t('video_recipes')}</h2>
            {videoRecipes.length > 0 ? (
              <Swiper
                modules={[Navigation]}
                spaceBetween={20}
                slidesPerView={1.2}
                navigation
                breakpoints={{
                  640: { slidesPerView: 2.2 },
                  768: { slidesPerView: 2.5 },
                  1024: { slidesPerView: 3 }
                }}
                className="relative"
              >
                {videoRecipes.map(recipe => (
                  <SwiperSlide key={recipe.id}>
                    <RecipeCard recipe={recipe} />
                  </SwiperSlide>
                ))}
              </Swiper>
            ) : (
              <p className="text-gray-500">{t('no_video_recipes')}</p>
            )}
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6">{t('popular_recipes')}</h2>
            {status === 'loading' && page === 1 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-gray-100 dark:bg-gray-700 rounded-lg h-64 animate-pulse"></div>
                ))}
              </div>
            ) : error ? (
              <div className="text-red-500 text-center py-8">{error}</div>
            ) : visibleRecipes.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {visibleRecipes.map((recipe) => (
                    <RecipeCard key={recipe.id} recipe={recipe} />
                  ))}
                </div>
                
                {status === 'loading' && page > 1 && (
                  <div className="flex justify-center mt-6">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-600"></div>
                  </div>
                )}
                
                {!hasMore && (
                  <div className="text-center mt-6 text-gray-500">
                    {t('viewed_all_recipes')}
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-500 mb-4">{t('no_recipes_found')}</p>
              </div>
            )}
          </section>

        </main>
      </div>
    </div>
  );
};

export default Recipes;