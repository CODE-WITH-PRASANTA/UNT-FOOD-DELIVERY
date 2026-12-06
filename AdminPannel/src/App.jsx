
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
import AddDeliveryBoy from "./Components/AddDeliveryBoy/AddDeliveryBoy";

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

            <Route path="/categories/add" element={<AddCatagory/>} />

            <Route path="/delivery-boys/add" element={<AddDeliveryBoy/>} />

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
