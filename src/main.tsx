import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import { Provider } from './lib'
import { Layout, Home, Products, Product, Contact, About } from './pages'
import Admin from './admin'
createRoot(document.getElementById('root')!).render(
  <BrowserRouter><Provider><Routes>
    <Route path="/admin/*" element={<Admin />} />
    <Route element={<Layout />}>
      <Route path="/" element={<Home />} /><Route path="/products" element={<Products />} />
      <Route path="/product/:id" element={<Product />} /><Route path="/about" element={<About />} />
      <Route path="/wholesale" element={<Contact kind="wholesale" />} /><Route path="/contact" element={<Contact kind="contact" />} />
    </Route></Routes></Provider></BrowserRouter>)
