
import { Navigate, Route, Routes } from "react-router-dom";

import Layout from "../components/Layout";

import Home from "../page/Home";
import LoginPage from "../page/LoginPage";
import CreateAccount from "../page/CreateAccount";
import ForgotPassword from "../page/ForgotPassword";
import OtpPage from "../page/OtpPage";
import OtpVerify from "../page/OtpVerify";
import AllCategories from "../page/AllCategories";
import Collection from "../page/Collection";
import Notification from "../page/Notification";
import MenSection from "../page/MenSection";
import WomenSection from "../page/WomenSection";
import OneGram from "../page/OneGram";
import ProductDetails from "../page/ProductDetails";
import ProductPage from "../page/ProductPage";
import Wishlist from "../page/Wishlist";
import Cart from "../page/Cart";
import Profile from "../page/Profile";

import PublicRoute from "./PublicRoute";
import ProtectedRoute from "./ProtectedRoute";
import ResetPassWord from "../page/ResetPassword";


export default function AppRoutes() {
  return (
    <Routes>

      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      <Route path="/create-account" element={<CreateAccount />} />
      <Route path="/otp-verify" element={<OtpVerify />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/forgot-otp" element={<OtpPage />} />
      <Route path="/reset-password" element={<ResetPassWord />} />

      <Route element={<Layout />}>

       
        {/* <Route path="/" element={<Deshbord/>}/> */}
         <Route path="/" element={<Home />} /> 

        <Route path="/categories" element={<AllCategories />} />
        <Route path="/men" element={<MenSection />} />
        <Route path="/women" element={<WomenSection />} />
        <Route path="/one-gram" element={<OneGram />} />
        <Route path="/collection" element={<Collection />} />
        <Route path="/product/:source/:id" element={<ProductDetails />} />
        <Route path="/productPage" element={<ProductPage />} />

        <Route element={<ProtectedRoute />}>
         <Route path="/" element={<Home />} /> 
          <Route path="/notification" element={<Notification />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/profile" element={<Profile />} />
        </Route>

      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />

    </Routes>
  );
}
