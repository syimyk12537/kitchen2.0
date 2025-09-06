import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../../firebase/config';
import RecipeCard from '../Recipes/RecipeCard';

// Категории для фильтра
const CATEGORIES = [
  { value: '', label: 'Все категории' },
  { value: 'main', label: 'Основные блюда' },
  { value: 'appetizer', label: 'Закуски' },
  { value: 'salad', label: 'Салаты' },
  { value: 'soup', label: 'Супы' },
  { value: 'dessert', label: 'Десерты' },
  { value: 'drink', label: 'Напитки' },
  { value: 'breakfast', label: 'Завтраки' },
  { value: 'side', label: 'Гарниры' }
];

// Уровни сложности
const DIFFICULTY_LEVELS = [
  { value: '', label: 'Любая сложность' },
  { value: 'easy', label: 'Легкая' },
  { value: 'medium', label: 'Средняя' },
  { value: 'hard', label: 'Сложная' }
];

// Время приготовления
const COOKING_TIMES = [
  { value: '', label: 'Любое время' },
  { value: '15', label: 'До 15 минут' },
  { value: '30', label: 'До 30 минут' },
  { value: '60', label: 'До 1 часа' },
  { value: '120', label: 'До 2 часов' }
];

// Рейтинги
const RATINGS = [
  { value: '', label: 'Любой рейтинг' },
  { value: '4.5', label: '4.5+ звезды' },
  { value: '4', label: '4+ звезды' },
  { value: '3', label: '3+ звезды' }
];

// Вспомогательная функция для безопасного приведения к строке и нижнему регистру
const safeToLowerCase = (value) => {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value.toLowerCase();
  if (typeof value.toString === 'function') return value.toString().toLowerCase();
  return String(value).toLowerCase();
};

// Вспомогательная функция для проверки массива
const safeArraySearch = (array, query) => {
  if (!Array.isArray(array)) return false;
  return array.some(item => 
    safeToLowerCase(item).includes(query)
  );
};

const SearchResults = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    category: '',
    difficulty: '',
    cookingTime: '',
    rating: ''
  });
  const [showFilters, setShowFilters] = useState(false); // Состояние для отображения фильтров

  const searchQuery = new URLSearchParams(location.search).get('q');

  useEffect(() => {
    const fetchResults = async () => {
      try {
        setLoading(true);
        
        if (!searchQuery) {
          setResults([]);
          setLoading(false);
          return;
        }

        // Нормализуем поисковый запрос
        const normalizedQuery = safeToLowerCase(searchQuery).trim();
        
        if (!normalizedQuery) {
          setResults([]);
          setLoading(false);
          return;
        }

        // Получаем все рецепты для клиентской фильтрации
        const allRecipesQuery = query(collection(db, 'recipes'), orderBy('title'));
        const allRecipesSnapshot = await getDocs(allRecipesQuery);
        const allRecipes = allRecipesSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));

        // Фильтруем рецепты на клиентской стороне
        const filteredRecipes = allRecipes.filter(recipe => {
          // Безопасное получение значений с проверкой на существование
          const title = safeToLowerCase(recipe.title || '');
          const description = safeToLowerCase(recipe.description || '');
          const keywords = Array.isArray(recipe.keywords) ? recipe.keywords : [];
          const ingredients = Array.isArray(recipe.ingredients) ? recipe.ingredients : [];

          // Поиск по ключевым словам (без учета регистра)
          const matchesKeywords = safeArraySearch(keywords, normalizedQuery);
          
          // Поиск по названию (без учета регистра)
          const matchesTitle = title.includes(normalizedQuery);
          
          // Поиск по ингредиентам (без учета регистра)
          const matchesIngredients = safeArraySearch(ingredients, normalizedQuery);
          
          // Поиск по описанию (без учета регистра)
          const matchesDescription = description.includes(normalizedQuery);

          // Поиск по начальным буквам слов в названии
          const matchesInitials = title.split(' ').some(word => 
            word.startsWith(normalizedQuery)
          );

          // Соответствует ли поисковому запросу
          const matchesSearch = matchesKeywords || matchesTitle || 
                              matchesIngredients || matchesDescription || matchesInitials;

          // Безопасное применение дополнительных фильтров
          const matchesCategory = filters.category ? 
            recipe.category === filters.category : true;

          const matchesDifficulty = filters.difficulty ? 
            recipe.difficulty === filters.difficulty : true;

          const matchesCookingTime = filters.cookingTime ? 
            (recipe.cookingTime || 0) <= parseInt(filters.cookingTime) : true;

          const matchesRating = filters.rating ? 
            (recipe.rating || 0) >= parseFloat(filters.rating) : true;

          return matchesSearch && matchesCategory && matchesDifficulty && 
                 matchesCookingTime && matchesRating;
        });

        setResults(filteredRecipes);
      } catch (err) {
        console.error("Ошибка поиска:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [searchQuery, filters]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      category: '',
      difficulty: '',
      cookingTime: '',
      rating: ''
    });
  };

  const toggleFilters = () => {
    setShowFilters(!showFilters);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">
        {t('Результат поиска')} {searchQuery && `"${searchQuery}"`}
      </h1>
      
      {/* Кнопка для показа/скрытия фильтров */}
      <div className="mb-6">
        <button
          onClick={toggleFilters}
          className="flex items-center px-4 py-2 bg-fuchsia-600 text-white rounded-md hover:bg-fuchsia-800 transition-colors"
        >
          <span>Фильтры</span>
          <svg 
            className={`ml-2 h-5 w-5 transform transition-transform ${showFilters ? 'rotate-180' : ''}`} 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>
      
      {/* Блок фильтров с условным отображением */}
      {showFilters && (
        <div className="bg-white p-4 rounded-lg shadow-md mb-6">
          <h2 className="text-xl font-semibold mb-4">Фильтры</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Категория</label>
              <select
                name="category"
                value={filters.category}
                onChange={handleFilterChange}
                className="w-full p-2 border border-gray-300 rounded-md"
              >
                {CATEGORIES.map(cat => (
                  <option key={cat.value} value={cat.value}>{cat.label}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Сложность</label>
              <select
                name="difficulty"
                value={filters.difficulty}
                onChange={handleFilterChange}
                className="w-full p-2 border border-gray-300 rounded-md"
              >
                {DIFFICULTY_LEVELS.map(level => (
                  <option key={level.value} value={level.value}>{level.label}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Время приготовления</label>
              <select
                name="cookingTime"
                value={filters.cookingTime}
                onChange={handleFilterChange}
                className="w-full p-2 border border-gray-300 rounded-md"
              >
                {COOKING_TIMES.map(time => (
                  <option key={time.value} value={time.value}>{time.label}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Минимальный рейтинг</label>
              <select
                name="rating"
                value={filters.rating}
                onChange={handleFilterChange}
                className="w-full p-2 border border-gray-300 rounded-md"
              >
                {RATINGS.map(rating => (
                  <option key={rating.value} value={rating.value}>{rating.label}</option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="mt-4 flex gap-2">
            <button
              onClick={clearFilters}
              className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
            >
              Сбросить фильтры
            </button>
            {searchQuery && (
              <button
                onClick={() => window.location.href = '/search'}
                className="px-4 py-2 bg-red-100 text-red-800 rounded-md hover:bg-red-200"
              >
                Очистить поиск
              </button>
            )}
          </div>
        </div>
      )}
      
      {loading ? (
        <div className="text-center py-12 text-gray-500">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
          <p className="mt-2">Поиск рецептов...</p>
        </div>
      ) : error ? (
        <div className="text-red-500 text-center py-8">
          <p>Произошла ошибка при поиске: {error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
          >
            Попробовать снова
          </button>
        </div>
      ) : results.length > 0 ? (
        <div>
          <p className="text-gray-600 mb-4">Найдено {results.length} рецептов</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {results.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-xl text-gray-600">
            {searchQuery ? `Нет результатов для "${searchQuery}"` : 'Введите поисковый запрос'}
          </p>
          <p className="text-gray-500 mt-2">
            {searchQuery ? 'Попробуйте изменить поисковый запрос или параметры фильтрации' : 'Ищите рецепты по названию, ингредиентам или ключевым словам'}
          </p>
        </div>
      )}
    </div>
  );
};

export default SearchResults;