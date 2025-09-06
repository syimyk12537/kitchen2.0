import React from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { useEffect } from "react";
import "./i18n";

import Header from "./components/Header";
import Footer from "./components/Footer";
import Breadcrumbs from "./components/Breadcrumbs";
import Home from "./components/Home";
import Recipes from "./components/Recipes/Recipes";
import CategoryRecipes from "./components/Recipes/CategoryRecipes";
import RecipeDetail from "./components/Recipes/RecipeDetail";
import HealthyFood from "./components/Categories/HealthyFood";
import Salads from "./components/Categories/Salads";
import Soups from "./components/Categories/Soups";
import MainDishes from "./components/Categories/MainDishes";
import Drinks from "./components/Categories/Drinks";
import Login from "./components/Auth/Login";
import SignUp from "./components/Auth/SignUp";
import PhoneAuth from "./components/Auth/PhoneAuth";
import Cart from "./components/Cart/Cart";
import Favorites from "./components/Favorites/Favorites";
import Profile from "./components/Profile/Profile";
import SearchResults from "./components/Search/SearchResults";
import ProtectedRoute from "./components/Auth/ProtectedRoute";
import AuthProvider from "./components/Auth/AuthProvider";
import LayoutWithSidebar from "./layouts/LayoutWithSidebar";
import ScrollToTop from "./components/UI/ScrollToTop";
import LoadingSpinner from "./components/UI/LoadingSpinner";

// Компонент для плавного скролла при изменении пути
const AutoScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }, [pathname]);

  return null;
};

const App = () => {
  const location = useLocation();

  // Список путей, где не нужно показывать Footer
  const noFooterRoutes = ["/login", "/signup", "/phone-auth"];
  const hideFooter = noFooterRoutes.includes(location.pathname);

  return (
    <AuthProvider>
      <div className="min-h-screen flex flex-col">
        <AutoScrollToTop />
        <ScrollToTop />
        
        <Header />
        <Breadcrumbs />
        
        <main className="flex-grow">
          <Routes>
            {/* Auth routes without sidebar */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/phone-auth" element={<PhoneAuth />} />

            {/* Routes with sidebar layout */}
            <Route element={<LayoutWithSidebar />}>
              <Route path="/" element={<Home />} />

              <Route path="/recipes" element={<Recipes />} />
              
              {/* Category routes - должны идти ПЕРЕД динамическим маршрутом */}
              <Route
                path="/recipes/breakfast"
                element={<CategoryRecipes category="breakfast" />}
              />
              <Route
                path="/recipes/lunch"
                element={<CategoryRecipes category="lunch" />}
              />
              <Route
                path="/recipes/dinner"
                element={<CategoryRecipes category="dinner" />}
              />
              <Route
                path="/recipes/healthy"
                element={<CategoryRecipes category="healthy" />}
              />
              <Route
                path="/recipes/snacks"
                element={<CategoryRecipes category="snacks" />}
              />
              <Route
                path="/recipes/dessert"
                element={<CategoryRecipes category="dessert" />}
              />

              {/* Other category pages */}
              <Route path="/drinks" element={<Drinks />} />
              <Route path="/main-dishes" element={<MainDishes />} />
              <Route path="/salads" element={<Salads />} />
              <Route path="/soups" element={<Soups />} />
              <Route path="/healthy" element={<HealthyFood />} />
              <Route path="/search" element={<SearchResults />} />

              {/* Dynamic recipe detail route - ДОЛЖЕН БЫТЬ ПОСЛЕДНИМ */}
              <Route path="/recipes/:id" element={<RecipeDetail />} />
            </Route>

            {/* Protected routes with sidebar */}
            <Route element={<ProtectedRoute />}>
              <Route path="/cart" element={<Cart />} />
              <Route path="/favorites" element={<Favorites />} />
              <Route path="/profile" element={<Profile />} />
            </Route>
          </Routes>
        </main>

        {/* Показываем футер только если текущий путь НЕ в списке исключений */}
        {!hideFooter && <Footer />}
      </div>
    </AuthProvider>
  );
};

export default App;