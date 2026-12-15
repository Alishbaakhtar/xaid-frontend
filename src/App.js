import React, { useState } from "react";
import Login from "./components/Login";
import Layout from "./components/Layout";

function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");

  if (!user) {
    return <Login onLoginSuccess={(userData) => setUser(userData)} />;
  }

  return (
    <Layout
      user={user}
      activeTab={activeTab}
      onNavigate={(tab) => setActiveTab(tab)}
      onLogout={() => {
        setUser(null);
        setActiveTab("dashboard");
      }}
    >
      <div className="bg-white rounded-xl border border-blue-100 p-6">
        <h3 className="text-base font-bold text-blue-900">
          Welcome, {user.username}
        </h3>
        <p className="text-sm text-slate-600 mt-1">
          Role: {user.role} | Active Tab: {activeTab}
        </p>
      </div>
    </Layout>
  );
}

export default App;



