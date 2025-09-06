import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { 
  getFeaturedRecipes, 
  getDrinks,
  getMainDishes,
  getHealthyFood,
  getSalads,
  getSoups,
  getBreakfast,
  getLunch,
  getDinner,
  getSnacks,
  getDessert,
  fetchAllRecipes
} from '../features/recipes/recipeSlice';
import RecipeCard from '../components/Recipes/RecipeCard';
import RecipeCardSkeleton from '../components/Recipes/RecipeCardSkeleton';
import mealCategories from '../utils/meal-categories';
import LoadingSpinner from '../components/UI/LoadingSpinner';

const Home = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { 
    status, 
    error,
    allRecipes = [],
  } = useSelector(state => state.recipes);

  const RECIPES_PER_PAGE = 6;

  const loadRecipes = useCallback(() => {
    dispatch(fetchAllRecipes());
    dispatch(getDrinks());
    dispatch(getMainDishes());
    dispatch(getHealthyFood());
    dispatch(getSalads());
    dispatch(getSoups());
    dispatch(getBreakfast());
    dispatch(getLunch());
    dispatch(getDinner());
    dispatch(getSnacks());
    dispatch(getDessert());
    dispatch(getFeaturedRecipes());
  }, [dispatch]);

  useEffect(() => {
    loadRecipes();
  }, [loadRecipes]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  const handleScroll = useCallback(() => {
    if (
      window.innerHeight + document.documentElement.scrollTop < 
      document.documentElement.offsetHeight - 100 ||
      status === 'loading' || 
      !hasMore ||
      allRecipes.length === 0
    ) {
      return;
    }
    
    if (page * RECIPES_PER_PAGE < allRecipes.length) {
      setPage(prevPage => prevPage + 1);
    } else {
      setHasMore(false);
    }
  }, [status, hasMore, page, allRecipes.length]);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  // Сбрасываем пагинацию при изменении всех рецептов
  useEffect(() => {
    setPage(1);
    setHasMore(true);
  }, [allRecipes.length]);

  const visibleRecipes = allRecipes.slice(0, page * RECIPES_PER_PAGE);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-4xl mb-4">😢</div>
          <div className="text-red-600 text-xl mb-4">{error}</div>
          <button 
            onClick={loadRecipes}
            className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition"
          >
            Попробовать снова
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-5 py-6">
      
      {/* Баннер и поиск */}
      <div className="relative rounded-lg overflow-hidden mb-6 h-52 lg:h-64">
        <img
          src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1350&q=80"
          alt="Cooking banner"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0  bg-opacity-40 flex items-center justify-center">
          <div className="text-center text-white px-4 w-full max-w-2xl">
            <h2 className="text-2xl lg:text-3xl font-bold mb-2">Добро пожаловать</h2>
            <h3 className="text-lg lg:text-xl mb-4">Найдите идеальный рецепт</h3>
            <form onSubmit={handleSearch} className="bg-white text-black bg-opacity-90 rounded-full p-1 inline-flex w-full max-w-xl mx-auto">
              <input
                type="text"
                placeholder="Что вы хотите приготовить сегодня?"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 px-4 py-2 rounded-l-full focus:outline-none"
              />
              <button
                type="submit"
                className="bg-red-600 text-white px-6 py-2 rounded-r-full hover:bg-red-700 transition"
              >
                Найти
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Категории */}
      <section className="mb-12">
  <h2 className="text-2xl font-bold mb-6">Категории рецептов</h2>
  <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-3 gap-5 sm:gap-6">
    {mealCategories.map(cat => (
      <Link 
        key={cat.id} 
        to={`/recipes/${cat.id}`}
        className="group block overflow-hidden rounded-xl shadow-md hover:shadow-xl transition duration-300 transform hover:-translate-y-1"
      >
        {/* Адаптивная высота для разных разрешений */}
        <div className="relative w-full h-28 xs:h-24 sm:h-28 md:h-32 lg:h-36 xl:h-40">
          <img
            src={cat.image}
            alt={cat.name}
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
          <div className="absolute inset-0  bg-opacity-30 flex items-end justify-center p-1 xs:p-2 sm:p-3">
            <h3 className="text-black text-xs xs:text-sm sm:text-base font-bold text-center">
              {cat.name}
            </h3>
          </div>
        </div>
      </Link>
    ))}
  </div>
</section>

      {/* Секция всех рецептов */}
      <section className="mb-12">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Все рецепты</h2>
          <div className="flex items-center">
            <span className="text-gray-500 mr-2">{allRecipes.length} рецептов</span>
          </div>
        </div>

        {status === 'loading' && page === 1 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <RecipeCardSkeleton key={i} />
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
            
            {/* Индикатор загрузки */}
            {status === 'loading' && page > 1 && (
              <div className="flex justify-center mt-8">
                <LoadingSpinner size="large" />
                <span className="ml-3 text-gray-600">Загрузка рецептов...</span>
              </div>
            )}
            
            {/* Сообщение о конце списка */}
            {!hasMore && (
              <div className="text-center mt-8">
                <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-6 border border-green-200">
                  <div className="text-4xl mb-2">🎉</div>
                  <p className="text-lg font-semibold text-gray-800">Вы просмотрели все рецепты!</p>
                  <p className="text-sm text-gray-600 mt-2">Возвращайтесь позже за новыми рецептами</p>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12">
            <div className="text-4xl mb-4">🍳</div>
            <p className="text-gray-500 mb-4">Рецепты не найдены</p>
            <Link 
              to="/recipes" 
              className="inline-block bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition"
            >
              Вернуться ко всем рецептам
            </Link>
          </div>
        )}
      </section>

      {/* Сезонные предложения */}
      <section>
        <h2 className="text-2xl font-bold mb-6">Сезонные предложения</h2>
        <div className="bg-gradient-to-r from-red-50 to-amber-50 rounded-xl p-6 mb-8 dark:from-gray-700 dark:to-gray-800">
          <h3 className="text-xl font-semibold mb-2">Десерты с летними ягодами</h3>
          <p className="text-gray-600 dark:text-gray-300 mb-4">
            Попробуйте наши лучшие рецепты с сезонными ягодами — клубникой, малиной и черникой.
          </p>
          <Link
            to="/recipes/dessert"
            className="inline-block bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition"
          >
            Смотреть рецепты
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;