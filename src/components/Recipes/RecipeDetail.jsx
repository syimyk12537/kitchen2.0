import React, { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  FiClock,
  FiHeart,
  FiShare2,
  FiShoppingCart,
  FiPlus,
  FiMinus,
  FiMessageSquare,
  FiTrash2,
  FiDollarSign,
  FiInfo,
  FiPlay,
  FiX,
} from "react-icons/fi";
import { FaHeart } from "react-icons/fa";
import { Rating } from "react-simple-star-rating";
import {
  doc,
  getDoc,
  collection,
  query,
  where,
  limit,
  getDocs,
  updateDoc,
  arrayUnion,
  arrayRemove,
} from "firebase/firestore";
import { db } from "../../firebase/config";
import { useDispatch, useSelector } from "react-redux";
import { toggleFavorite } from "../../features/user/userSlice";
import { addItem } from "../../features/cart/cartSlice";

const RecipeDetail = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const { user } = useSelector((state) => state.auth);
  const { favorites } = useSelector((state) => state.user);
  const commentsRef = useRef(null);

  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const [servings, setServings] = useState(1);
  const [activeStep, setActiveStep] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [similarRecipes, setSimilarRecipes] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [showComments, setShowComments] = useState(false);
  const [ingredientPrices, setIngredientPrices] = useState({});
  const [totalPrice, setTotalPrice] = useState(0);
  const [priceLoading, setPriceLoading] = useState(true);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [videoLoading, setVideoLoading] = useState(false);

  const getTranslatedText = (text) => {
    if (!text) return "";
    if (typeof text === "string") return text;
    if (typeof text === "object") {
      return text[t('language_code')] || text.ru || Object.values(text)[0] || "";
    }
    return text;
  };

  const getYouTubeId = (url) => {
    if (!url) return null;
    
    const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[7].length === 11) ? match[7] : null;
  };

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
      total = recipe.price * servings;
    } else {
      recipe.ingredients.forEach(ingredient => {
        total += calculateIngredientPrice(ingredient) * servings;
      });
    }
    
    setTotalPrice(total);
  }, [recipe, ingredientPrices, servings]);

  useEffect(() => {
    const fetchRecipe = async () => {
      setLoading(true);
      try {
        const docRef = doc(db, "recipes", id);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const recipeData = { id: docSnap.id, ...docSnap.data() };
          setRecipe(recipeData);
          setIsFavorite(favorites.includes(docSnap.id));
          setError(null);

          if (recipeData.category) {
            const q = query(
              collection(db, "recipes"),
              where("category", "==", recipeData.category),
              limit(4)
            );
            const querySnapshot = await getDocs(q);
            const similar = querySnapshot.docs
              .filter((doc) => doc.id !== recipeData.id)
              .map((doc) => ({ id: doc.id, ...doc.data() }));
            setSimilarRecipes(similar);
          }
        } else {
          setError(t('recipe_not_found'));
          setRecipe(null);
        }
      } catch (err) {
        setError(t('recipe_load_error'));
        setRecipe(null);
      } finally {
        setLoading(false);
      }
    };

    fetchRecipe();
  }, [id, favorites, t]);

  useEffect(() => {
    if (showComments && commentsRef.current) {
      commentsRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [showComments]);

  useEffect(() => {
    let interval;
    if (timerActive) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerActive]);

  const handleFavorite = () => {
    if (!user) return;
    dispatch(toggleFavorite({ userId: user.uid, recipeId: id }));
    setIsFavorite(!isFavorite);
  };

  const handleAddToCart = () => {
    if (!user || !recipe) return;
    dispatch(
      addItem({
        id: recipe.id,
        title: getTranslatedText(recipe.title),
        image: getTranslatedText(recipe.image),
        quantity: 1,
        price: totalPrice,
        servings: servings,
        totalPrice: totalPrice
      })
    );
  };

  const handleAddComment = async () => {
    if (!commentText.trim() || !user || !recipe) return;

    const newComment = {
      id: Date.now().toString(),
      author: user.displayName || t('anonymous'),
      text: commentText,
      date: new Date().toLocaleDateString(t('language_code')),
      timestamp: new Date().getTime(),
      userId: user.uid,
    };

    try {
      const recipeRef = doc(db, "recipes", recipe.id);
      await updateDoc(recipeRef, {
        comments: arrayUnion(newComment),
      });

      setRecipe((prev) => ({
        ...prev,
        comments: [...(prev.comments || []), newComment],
      }));

      setCommentText("");
    } catch (err) {
      console.error(t('comment_add_error'), err);
    }
  };

  const handleDeleteComment = async (commentId, userId) => {
    if (!user || user.uid !== userId) return;

    try {
      const recipeRef = doc(db, "recipes", recipe.id);
      const commentToDelete = recipe.comments.find(c => c.id === commentId);
      
      if (commentToDelete) {
        await updateDoc(recipeRef, {
          comments: arrayRemove(commentToDelete),
        });

        setRecipe((prev) => ({
          ...prev,
          comments: prev.comments.filter((comment) => comment.id !== commentId),
        }));
      }
    } catch (err) {
      console.error(t('comment_delete_error'), err);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const adjustIngredientAmount = (amount) => {
    if (!amount) return "";
    const numericValue = parseFloat(amount);
    if (isNaN(numericValue)) return amount;
    return (numericValue * servings).toFixed(2);
  };

  const handleRating = (rate) => {
    setUserRating(rate);
  };

  const handleVideoOpen = () => {
    setShowVideoModal(true);
    setVideoLoading(true);
  };

  const handleVideoClose = () => {
    setShowVideoModal(false);
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
    </div>
  );
  
  if (error) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center text-red-600 text-xl">{error}</div>
    </div>
  );
  
  if (!recipe) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center text-gray-600 text-xl">{t('recipe_not_found')}</div>
    </div>
  );

  const videoId = recipe.video ? getYouTubeId(recipe.video) : null;
  const embedUrl = videoId ? `https://www.youtube.com/embed/${videoId}` : null;

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {showVideoModal && embedUrl && (
        <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4">
          <div className="relative w-full max-w-4xl">
            <button
              onClick={handleVideoClose}
              className="absolute -top-10 right-0 text-white text-2xl z-10"
            >
              <FiX size={28} />
            </button>
            <div className="relative bg-black w-full aspect-video rounded-lg overflow-hidden">
              {videoLoading && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
                </div>
              )}
              <iframe
                src={embedUrl}
                className="w-full h-full"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                onLoad={() => setVideoLoading(false)}
                title={t('recipe_video')}
              ></iframe>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-md overflow-hidden mb-8">
        <div className="relative">
          <img
            src={getTranslatedText(recipe.image)}
            alt={getTranslatedText(recipe.title)}
            className="w-full h-74 md:h-136 object-cover"
          />
          
          {recipe.video && (
            <div className="absolute top-4 right-4">
              <button
                onClick={handleVideoOpen}
                className="bg-white/90 p-3 rounded-full shadow-lg flex items-center justify-center hover:bg-white transition-colors"
                title={t('watch_recipe_video')}
              >
                <FiPlay size={24} className="text-red-600" />
              </button>
            </div>
          )}
          
          <div className="absolute top-4 left-4">
            <div className="bg-white/90 px-3 py-1 rounded-full shadow-lg">
              <span className="text-sm font-semibold text-gray-700">
                {recipe.category || t('recipe')}
              </span>
            </div>
          </div>
          <div className="absolute bottom-4 right-4 flex items-center space-x-3">
            <div className="bg-white/90 p-2 px-1 rounded-full shadow-lg flex items-center">
              <Rating
                initialValue={recipe.rating || 0}
                onClick={handleRating}
                size={20}
                className="mr-1"
              />
              <span className="text-sm text-gray-700">
                ({recipe.ratingCount || 0})
              </span>
            </div>
          </div>
        </div>

        <div className="flex justify-around p-4 border-b">
          <button
            onClick={handleFavorite}
            className={`flex flex-col items-center ${
              isFavorite ? "text-red-600" : "text-gray-600"
            }`}
          >
            {isFavorite ? <FaHeart size={24} /> : <FiHeart size={24} />}
            <span className="text-sm mt-1">{t('to_favorites')}</span>
          </button>

          <button
            onClick={() => setShowComments(!showComments)}
            className="flex flex-col items-center text-gray-600"
          >
            <FiMessageSquare size={24} />
            <span className="text-sm mt-1">{t('comments')}</span>
          </button>

          {recipe.video && (
            <button
              onClick={handleVideoOpen}
              className="flex flex-col items-center text-gray-600"
            >
              <FiPlay size={24} />
              <span className="text-sm mt-1">{t('video')}</span>
            </button>
          )}

          <button className="flex flex-col items-center text-gray-600">
            <FiShare2 size={24} />
            <span className="text-sm mt-1">{t('share')}</span>
          </button>
        </div>

        <div className="p-6">
          <h1 className="text-2xl md:text-3xl font-bold mb-4">
            {getTranslatedText(recipe.title)}
          </h1>
          <p className="text-gray-600 mb-6">
            {getTranslatedText(recipe.description)}
          </p>

          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-green-800 mb-2">
                  {t('dish_cost')}
                </h3>
                <p className="text-2xl font-bold text-green-700">
                  {totalPrice.toFixed(2)} {t('currency_rub')}
                </p>
                <p className="text-sm text-green-600">
                  {t('for_portions', { count: servings })}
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
              onClick={handleAddToCart}
              disabled={totalPrice === 0}
              className="mt-6 w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white py-3 px-4 rounded-lg flex items-center justify-center transition-colors"
            >
              <FiShoppingCart className="mr-2" />
              {totalPrice > 0 ? `${t('order_for')} ${totalPrice.toFixed(2)} ${t('currency_rub')}` : t('not_available_for_order')}
            </button>
          </div>

          <div className="mb-8">
            <h2 className="text-xl font-bold mb-4">{t('step_by_step_recipe')}</h2>

            <div className="bg-gray-100 p-4 rounded-lg mb-4">
              <h3 className="font-medium mb-2">{t('prepare')}</h3>
              <p>
                {getTranslatedText(recipe.prepNotes) || t('prepare_ingredients')}
              </p>
            </div>

            <button
              onClick={() => setTimerActive(!timerActive)}
              className="mb-4 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg flex items-center transition-colors"
            >
              <FiClock className="mr-2" />
              {timerActive
                ? `${t('timer')}: ${formatTime(timerSeconds)}`
                : t('start_cooking')}
            </button>

            {recipe.steps?.map((step, idx) => (
              <div
                key={idx}
                className={`mb-6 p-4 rounded-lg ${
                  activeStep === idx
                    ? "bg-blue-50 border-l-4 border-blue-500"
                    : "bg-gray-50"
                }`}
              >
                <h3 className="font-bold mb-2">{t('step')} {idx + 1}</h3>
                <p className="mb-3">{getTranslatedText(step.description)}</p>
                {step.image && (
                  <img
                    src={getTranslatedText(step.image)}
                    alt={`${t('step')} ${idx + 1}`}
                    className="w-full rounded-lg mb-3"
                  />
                )}
                {step.video && (
                  <div className="mb-3 relative">
                    <div className="relative w-full max-w-md aspect-video bg-black rounded-lg overflow-hidden">
                      <iframe
                        src={step.video}
                        className="w-full h-full"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        title={`${t('step_video')} ${idx + 1}`}
                      ></iframe>
                    </div>
                  </div>
                )}
                <button
                  onClick={() => setActiveStep(idx)}
                  className="text-blue-600 hover:text-blue-800 text-sm"
                >
                  {activeStep === idx ? t('current_step') : t('go_to_step')}
                </button>
              </div>
            ))}
          </div>

          <div ref={commentsRef} className="border-t pt-6 mb-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">
                {t('comments')} ({recipe.comments?.length || 0})
              </h2>
              <button
                onClick={() => setShowComments(!showComments)}
                className="md:hidden text-blue-600 flex items-center"
              >
                <FiMessageSquare className="mr-1" />
                {showComments ? t('hide') : t('show')}
              </button>
            </div>

            {(showComments || window.innerWidth >= 768) && (
              <>
                {recipe.comments?.length > 0 ? (
                  <div className="space-y-4 mb-6">
                    {recipe.comments
                      .sort((a, b) => b.timestamp - a.timestamp)
                      .map((comment) => (
                        <div key={comment.id} className="border-b pb-4 relative">
                          <div className="flex justify-between items-start mb-2">
                            <span className="font-semibold">
                              {comment.author}
                            </span>
                            <span className="text-gray-500 text-sm">
                              {comment.date}
                            </span>
                          </div>
                          <p className="pr-8">{comment.text}</p>
                          {user && user.uid === comment.userId && (
                            <button
                              onClick={() =>
                                handleDeleteComment(comment.id, comment.userId)
                              }
                              className="absolute top-0 right-0 text-gray-400 hover:text-red-500 transition-colors"
                              title={t('delete_comment')}
                            >
                              <FiTrash2 size={16} />
                            </button>
                          )}
                        </div>
                      ))}
                  </div>
                ) : (
                  <p className="text-gray-500 mb-6">
                    {t('no_comments_yet')}
                  </p>
                )}

                {user && (
                  <div className="mt-4">
                    <textarea
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      className="w-full p-3 border rounded-lg mb-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder={t('leave_your_comment')}
                      rows="3"
                    ></textarea>
                    <button
                      onClick={handleAddComment}
                      disabled={!commentText.trim()}
                      className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-6 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {t('send')}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {similarRecipes.length > 0 && (
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <h2 className="text-xl font-bold mb-4">{t('similar_recipes')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {similarRecipes.map((similarRecipe) => {
              const similarPrice = similarRecipe.price || 0;
              return (
                <Link
                  key={similarRecipe.id}
                  to={`/recipes/${similarRecipe.id}`}
                  className="flex flex-col bg-gray-50 rounded-lg p-4 hover:shadow-lg transition-shadow group relative"
                >
                  {similarPrice > 0 && (
                    <div className="absolute top-2 right-2 bg-green-600 text-white px-2 py-1 rounded-full text-sm font-semibold">
                      {similarPrice} {t('currency_rub')}
                    </div>
                  )}
                  <img
                    src={getTranslatedText(similarRecipe.image)}
                    alt={getTranslatedText(similarRecipe.title)}
                    className="w-full h-32 object-cover rounded-lg mb-3"
                  />
                  <h3 className="font-medium text-center group-hover:text-red-600 mb-1 line-clamp-2">
                    {getTranslatedText(similarRecipe.title)}
                  </h3>
                  <p className="text-sm text-gray-500 text-center">
                    {similarRecipe.cookingTime} {t('min')} • {similarRecipe.rating || 0} ★
                  </p>
                  {similarPrice === 0 && (
                    <p className="text-xs text-gray-400 text-center mt-1">
                      {t('price_not_available')}
                    </p>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default RecipeDetail;