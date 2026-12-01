import React from "react";
import { NavLink } from "react-router-dom";
import './sideNav.css';

export default function  sideNav() {
    const [isOpen, setIsOpen] =useState(false);
    return (
        <aside className="common-sidenav">
             <div className="sidenav-brand">
                <h2>Restaurant</h2>
             </div>

             <nav className="sidenav-links">
                
                <NavLink to="/" end className="sidenav-item">
          🍽️ Customer Menu
        </NavLink>

        <NavLink to="/kitchen" className="sidenav-item">
          👨‍🍳 Kitchen Display
        </NavLink>

        <NavLink to="/owner" className="sidenav-item">
          📊 Owner Dashboard
        </NavLink>
             </nav>


        </aside>
    )
}