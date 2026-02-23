import { useStateProvider } from "../../context/StateContext";
import { GET_SELLER_DASHBOARD_DATA, HOST } from "../../utils/constants";
import axios from "axios";
import Image from "next/image";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { 
  FiBriefcase, FiShoppingBag, FiMail, FiFolder, FiUser, 
  FiDollarSign, FiTrendingUp, FiCalendar, FiStar,
  FiArrowRight, FiEdit, FiEye
} from "react-icons/fi";

function Index() {
  const [{ userInfo }] = useStateProvider();
  const router = useRouter();
  const [dashboardData, setDashboardData] = useState(undefined);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getBuyerDashboardData = async () => {
      try {
        setLoading(true);
        const response = await axios.get(GET_SELLER_DASHBOARD_DATA, {
          withCredentials: true,
        });
        if (response.status === 200) {
          setDashboardData(response.data.dashboardData);
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };
    if (userInfo) {
      getBuyerDashboardData();
    }
  }, [userInfo]);

  const quickActions = [
    {
      title: "Create New Gig",
      description: "Start offering a new service",
      icon: FiBriefcase,
      color: "bg-orange-500",
      hoverColor: "hover:bg-orange-600",
      onClick: () => router.push("/seller/gigs/create"),
    },
    {
      title: "Manage Portfolio",
      description: "Update your work samples",
      icon: FiFolder,
      color: "bg-orange-400",
      hoverColor: "hover:bg-orange-500",
      onClick: () => router.push("/seller/portfolio"),
    },
    {
      title: "Edit Profile",
      description: "Update your information",
      icon: FiUser,
      color: "bg-orange-600",
      hoverColor: "hover:bg-orange-700",
      onClick: () => router.push("/seller/freelancer-profile"),
    },
    {
      title: "View Orders",
      description: "Check your active orders",
      icon: FiShoppingBag,
      color: "bg-orange-500",
      hoverColor: "hover:bg-orange-600",
      onClick: () => router.push("/seller/orders"),
    },
  ];

  if (loading) {
    return (
      <div className="min-h-[80vh] bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#F97316]"></div>
        </div>
      </div>
    );
  }

  return (
    <>
      {userInfo && (
        <div className="min-h-[80vh] bg-white py-8 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            {/* Welcome Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900">
                Welcome back, {userInfo.fullName || userInfo.username}! 👋
              </h1>
              <p className="text-gray-600 mt-2">Here's what's happening with your business today</p>
            </div>

            {/* Profile Card */}
            <div className="bg-gradient-to-r from-[#F97316] to-[#EA580C] rounded-xl shadow-lg p-6 mb-8 text-white">
              <div className="flex items-center gap-6">
                <div className="flex-shrink-0">
                  {userInfo?.imageName ? (
                    <Image
                      src={userInfo.imageName}
                      alt="Profile"
                      width={100}
                      height={100}
                      className="rounded-full border-4 border-white shadow-lg"
                    />
                  ) : (
                    <div className="bg-white h-24 w-24 flex items-center justify-center rounded-full border-4 border-white shadow-lg">
                      <span className="text-5xl text-[#F97316] font-bold">
                        {userInfo.email[0].toUpperCase()}
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold">{userInfo.fullName}</h2>
                  <p className="text-orange-100 text-lg">@{userInfo.username}</p>
                  <p className="text-white/90 mt-2 max-w-2xl">
                    {userInfo.description || "Complete your profile to attract more clients"}
                  </p>
                </div>
                <button
                  onClick={() => router.push("/profile")}
                  className="flex-shrink-0 bg-white text-[#F97316] px-6 py-3 rounded-lg font-semibold hover:bg-orange-50 transition-colors flex items-center gap-2"
                >
                  <FiEdit /> Edit Profile
                </button>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div
                className="bg-white rounded-lg shadow-md border border-gray-100 p-6 cursor-pointer hover:shadow-lg hover:border-orange-200 transition-all group"
                onClick={() => router.push("/seller/gigs")}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-orange-50 p-3 rounded-lg group-hover:bg-orange-100 group-hover:scale-110 transition-all">
                    <FiBriefcase className="w-6 h-6 text-[#F97316]" />
                  </div>
                  <FiArrowRight className="text-gray-400 group-hover:text-[#F97316] transition-colors" />
                </div>
                <h3 className="text-gray-600 text-sm font-medium mb-1">Total Gigs</h3>
                <p className="text-3xl font-bold text-gray-900">{dashboardData?.gigs || 0}</p>
                <p className="text-xs text-gray-500 mt-2">Click to manage</p>
              </div>

              <div
                className="bg-white rounded-lg shadow-md border border-gray-100 p-6 cursor-pointer hover:shadow-lg hover:border-orange-200 transition-all group"
                onClick={() => router.push("/seller/orders")}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-orange-50 p-3 rounded-lg group-hover:bg-orange-100 group-hover:scale-110 transition-all">
                    <FiShoppingBag className="w-6 h-6 text-[#F97316]" />
                  </div>
                  <FiArrowRight className="text-gray-400 group-hover:text-[#F97316] transition-colors" />
                </div>
                <h3 className="text-gray-600 text-sm font-medium mb-1">Total Orders</h3>
                <p className="text-3xl font-bold text-gray-900">{dashboardData?.orders || 0}</p>
                <p className="text-xs text-gray-500 mt-2">Active and completed</p>
              </div>

              <div
                className="bg-white rounded-lg shadow-md border border-gray-100 p-6 cursor-pointer hover:shadow-lg hover:border-orange-200 transition-all group"
                onClick={() => router.push("/seller/unread-messages")}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-orange-50 p-3 rounded-lg group-hover:bg-orange-100 group-hover:scale-110 transition-all relative">
                    <FiMail className="w-6 h-6 text-[#F97316]" />
                    {dashboardData?.unreadMessages > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                        {dashboardData.unreadMessages}
                      </span>
                    )}
                  </div>
                  <FiArrowRight className="text-gray-400 group-hover:text-[#F97316] transition-colors" />
                </div>
                <h3 className="text-gray-600 text-sm font-medium mb-1">Unread Messages</h3>
                <p className="text-3xl font-bold text-gray-900">{dashboardData?.unreadMessages || 0}</p>
                <p className="text-xs text-gray-500 mt-2">Click to view</p>
              </div>

              <div className="bg-white rounded-lg shadow-md border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-orange-50 p-3 rounded-lg">
                    <FiEye className="w-6 h-6 text-[#F97316]" />
                  </div>
                </div>
                <h3 className="text-gray-600 text-sm font-medium mb-1">Profile Views</h3>
                <p className="text-3xl font-bold text-gray-900">{dashboardData?.views || 0}</p>
                <p className="text-xs text-gray-500 mt-2">Last 30 days</p>
              </div>
            </div>

            {/* Revenue Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white rounded-lg shadow-md border border-gray-100 p-6 hover:shadow-lg hover:border-orange-200 transition-all">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-gray-600 text-sm font-medium">Earnings Today</h3>
                  <div className="bg-orange-50 p-2 rounded-lg">
                    <FiCalendar className="text-[#F97316]" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-[#F97316]">
                  ${dashboardData?.dailyRevenue || 0}
                </p>
                <p className="text-xs text-gray-500 mt-2">Current day revenue</p>
              </div>

              <div className="bg-white rounded-lg shadow-md border border-gray-100 p-6 hover:shadow-lg hover:border-orange-200 transition-all">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-gray-600 text-sm font-medium">Monthly Earnings</h3>
                  <div className="bg-orange-50 p-2 rounded-lg">
                    <FiTrendingUp className="text-[#F97316]" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-[#F97316]">
                  ${dashboardData?.monthlyRevenue || 0}
                </p>
                <p className="text-xs text-gray-500 mt-2">This month's total</p>
              </div>

              <div className="bg-white rounded-lg shadow-md border border-gray-100 p-6 hover:shadow-lg hover:border-orange-200 transition-all">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-gray-600 text-sm font-medium">Yearly Earnings</h3>
                  <div className="bg-orange-50 p-2 rounded-lg">
                    <FiDollarSign className="text-[#F97316]" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-[#F97316]">
                  ${dashboardData?.revenue || 0}
                </p>
                <p className="text-xs text-gray-500 mt-2">Total this year</p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {quickActions.map((action, index) => (
                  <div
                    key={index}
                    onClick={action.onClick}
                    className="bg-white border border-gray-100 rounded-lg shadow-md p-6 cursor-pointer hover:shadow-lg hover:border-orange-200 transition-all group"
                  >
                    <div className={`${action.color} ${action.hoverColor} p-4 rounded-lg inline-block mb-4 group-hover:scale-110 transition-transform`}>
                      <action.icon className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{action.title}</h3>
                    <p className="text-sm text-gray-600">{action.description}</p>
                    <div className="mt-4 flex items-center text-sm font-medium text-[#F97316] group-hover:gap-2 transition-all">
                      Get started <FiArrowRight className="ml-1 group-hover:ml-2 transition-all" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Additional Info Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div
                className="bg-white rounded-lg shadow-md border border-gray-100 p-6 cursor-pointer hover:shadow-lg hover:border-orange-200 transition-all"
                onClick={() => router.push("/seller/portfolio")}
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="bg-orange-50 p-3 rounded-lg">
                    <FiFolder className="w-6 h-6 text-[#F97316]" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Portfolio</h3>
                    <p className="text-sm text-gray-600">Showcase your best work</p>
                  </div>
                </div>
                <button className="w-full bg-orange-50 hover:bg-orange-100 text-[#F97316] py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2">
                  Manage Portfolio <FiArrowRight />
                </button>
              </div>

              <div
                className="bg-white rounded-lg shadow-md border border-gray-100 p-6 cursor-pointer hover:shadow-lg hover:border-orange-200 transition-all"
                onClick={() => router.push("/seller/freelancer-profile")}
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="bg-orange-50 p-3 rounded-lg">
                    <FiUser className="w-6 h-6 text-[#F97316]" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Freelancer Profile</h3>
                    <p className="text-sm text-gray-600">Update your professional details</p>
                  </div>
                </div>
                <button className="w-full bg-orange-50 hover:bg-orange-100 text-[#F97316] py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2">
                  Edit Profile <FiArrowRight />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Index;
