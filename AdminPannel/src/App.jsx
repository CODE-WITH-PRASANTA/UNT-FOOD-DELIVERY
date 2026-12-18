
import React from "react";
import {
  BrowserRouter,
  Route,
  Routes,
  Navigate,
} from "react-router-dom";

import Login from "./Components/Login/Login";
import ProtectedRoutes from "./Components/ProtectedRoutes/ProtectedRoutes";

import MainLayout from "./Layout/MainLayout/MainLayout";
import Dashboard from "./Pages/Dashboard/Dashboard";
import AddLocation from "./Components/AddLocation/AddLocation";
import ManageLocation from "./Components/ManageLocation/ManageLocation";
import AddCatagory from "./Components/AddCatagory/AddCatagory";
import CatagoryManagement from "./Components/CatagoryManagement/CatagoryManagement";
import OrdersManage from "./Components/OrdersManage/OrdersManage";
import FoodCategoryAdd from "./Components/FoodCategoryAdd/FoodCategoryAdd";
import AddDeliveryBoy from "./Components/AddDeliveryBoy/AddDeliveryBoy";
import BlogAdd from "./Components/BlogAdd/BlogAdd";
import ManageBlog from "./Components/ManageBlog/ManageBlog";
import BlogCategory from "./Components/BlogCategory/BlogCategory";
import SupportSystem from "./Components/SupportSystem/SupportSystem";
import HireResturant from "./Components/HireResturant/HireResturant";
import ResturantManage from "./Components/ResturantManage/ResturantManage";
import ResturantDetails from "./Components/ResturantDetails/ResturantDetails";
import Seeting from "./Components/Seeting/Seeting";
import Profile from "./Components/Profile/Profile";
import WalletManagement from "./Pages/WalletManagement/WalletManagement";
import PaymentRequest from "./Components/PaymentRequest/PaymentRequest";
import FoodRequestSupport from "./Components/FoodRequestSupport/FoodRequestSupport";
import TestimonialManage from "./Components/TestimonialManage/TestimonialManage";

const App = () => {
  return (
    <BrowserRouter>
      <Routes>

        {/* PUBLIC LOGIN ROUTE */}
        <Route
          path="/login"
          element={<Login />}
        />

        {/* PROTECTED ROUTES */}
        <Route element={<ProtectedRoutes />}>
          <Route path="/" element={<MainLayout />}>

            {/* DEFAULT DASHBOARD */}
            <Route
              index
              element={<Dashboard />}
            />

            {/* Add more protected pages here */}
            <Route path="/locations/add" element={<AddLocation/>} />

            <Route path="/locations" element={<ManageLocation/>} />

            <Route path="/categories" element={<AddCatagory/>} />
            <Route path="/category-add" element={<FoodCategoryAdd/>} />
            <Route path="/category-manage" element={<CatagoryManagement/>} />

            <Route path="/delivery-boys" element={<AddDeliveryBoy/>} />

            <Route path="/wallets" element={<WalletManagement/>} />
            <Route path="/orders" element={<OrdersManage/>} />

            <Route path="/blogs/categories" element={<BlogCategory/>} />
            <Route path="/blogs/add" element={<BlogAdd/>} />
            <Route path="/blogs" element={<ManageBlog/>} />

            <Route path="/testimonials" element={<TestimonialManage/>} />
            <Route path="/support" element={<SupportSystem/>} />
            <Route path="/restaurants/hire" element={<HireResturant/>} />

            <Route path="/restaurants" element={<ResturantManage/>} />
            <Route path="/restaurants/payment-requests" element={<PaymentRequest/>} />
            <Route path="/restaurants/food-request-support" element={<FoodRequestSupport/>} />
            <Route path="/restaurants/:id" element={<ResturantDetails/>} />

            <Route path="/settings" element={<Seeting/>} />
            <Route path="/profile" element={<Profile/>} />

          </Route>
        </Route>

        {/* UNKNOWN ROUTES */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
};

export default App;
