import React from "react";
import { FiHeart, FiMessageSquare, FiPlay, FiShare2 } from "react-icons/fi";
import { FaHeart } from "react-icons/fa";

const RecipeActions = ({ isFavorite, onFavorite, showComments, onToggleComments, hasVideo, onVideoOpen, t }) => {
  return (
    <div className="flex justify-around p-4 border-b">
      <button
        onClick={onFavorite}
        className={`flex flex-col items-center ${
          isFavorite ? "text-red-600" : "text-gray-600"
        }`}
      >
        {isFavorite ? <FaHeart size={24} /> : <FiHeart size={24} />}
        <span className="text-sm mt-1">{t('to_favorites')}</span>
      </button>

      <button
        onClick={onToggleComments}
        className="flex flex-col items-center text-gray-600"
      >
        <FiMessageSquare size={24} />
        <span className="text-sm mt-1">{t('comments')}</span>
      </button>

      {hasVideo && (
        <button
          onClick={onVideoOpen}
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
  );
};

export default RecipeActions;