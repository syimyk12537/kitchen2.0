import React, { forwardRef, useState } from "react";
import { FiMessageSquare, FiTrash2 } from "react-icons/fi";
import { updateDoc, arrayUnion, arrayRemove, doc } from "firebase/firestore";
import { db } from "../../firebase/config";

const RecipeComments = forwardRef(({ 
  recipe, 
  user, 
  showComments, 
  onToggleComments, 
  onUpdateRecipe, 
  getTranslatedText, 
  t 
}, ref) => {
  const [commentText, setCommentText] = useState("");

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

      onUpdateRecipe((prev) => ({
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

        onUpdateRecipe((prev) => ({
          ...prev,
          comments: prev.comments.filter((comment) => comment.id !== commentId),
        }));
      }
    } catch (err) {
      console.error(t('comment_delete_error'), err);
    }
  };

  return (
    <div ref={ref} className="border-t pt-6 mb-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">
          {t('comments')} ({recipe.comments?.length || 0})
        </h2>
        <button
          onClick={onToggleComments}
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
  );
});

RecipeComments.displayName = "RecipeComments";

export default RecipeComments;