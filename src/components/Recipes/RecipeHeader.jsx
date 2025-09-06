import React, { useState } from "react";
import { FiPlay, FiX } from "react-icons/fi";
import { Rating } from "react-simple-star-rating";

const RecipeHeader = ({ recipe, showVideoModal, onVideoClose, getTranslatedText, t }) => {
  const [videoLoading, setVideoLoading] = useState(false);
  const [userRating, setUserRating] = useState(0);

  const getYouTubeId = (url) => {
    if (!url) return null;
    const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[7].length === 11) ? match[7] : null;
  };

  const videoId = recipe.video ? getYouTubeId(recipe.video) : null;
  const embedUrl = videoId ? `https://www.youtube.com/embed/${videoId}` : null;

  const handleRating = (rate) => setUserRating(rate);

  return (
    <>
      {showVideoModal && embedUrl && (
        <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4">
          <div className="relative w-full max-w-4xl">
            <button
              onClick={onVideoClose}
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
                onClick={() => setShowVideoModal(true)}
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
      </div>
    </>
  );
};

export default RecipeHeader;