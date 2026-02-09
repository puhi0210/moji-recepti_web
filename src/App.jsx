import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";

import Login from "./pages/Login";
import Recipes from "./pages/Recipes";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import { me, clearTokens } from "./auth";
import Inventory from "./pages/Inventory";
import ShoppingLists from "./pages/ShoppingLists";
import ShoppingListDetail from "./pages/ShoppingListDetail";
import RecipeDetail from "./pages/RecipeDetail";



export default function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadMe() {
      try {
        const u = await me();
        if (!cancelled) setUser(u);
      } catch {
        // če token ne velja, raje čist logout
        clearTokens();
        if (!cancelled) setUser(null);
      }
    }

    loadMe();
    return () => { cancelled = true; };
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/recipes" replace />} />

        <Route path="/login" element={<Login />} />

        <Route
          element={
            <ProtectedRoute>
              <Layout user={user} />
            </ProtectedRoute>
          }
        >
          <Route path="/recipes" element={<Recipes />} />          
          <Route path="/recipes/:id" element={<RecipeDetail />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/shopping-lists" element={<ShoppingLists />} />
          <Route path="/shopping-lists/:id" element={<ShoppingListDetail />} />
        </Route>

        <Route path="*" element={<Navigate to="/recipes" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
