import { lazy } from "react";
import { createBrowserRouter } from "react-router";
import { Layout } from "./Layout";
import Home from "@/pages/Home";

// Trang chủ tải ngay; các trang khác (đặc biệt trang có 3D) tải khi cần.
const KnowledgeList = lazy(() => import("@/pages/Knowledge/KnowledgeList"));
const Lesson = lazy(() => import("@/pages/Knowledge/Lesson"));
const BlindSpot = lazy(() => import("@/pages/Topic/BlindSpot"));
const PlayMap = lazy(() => import("@/pages/Play/PlayMap"));
const PlayLevel = lazy(() => import("@/pages/Play/PlayLevel"));
const TrafficDemo = lazy(() => import("@/pages/Drive/TrafficDemo"));
const DriveRoles = lazy(() => import("@/pages/Drive/DriveRoles"));
const DriveMotorbike = lazy(() => import("@/pages/Drive/DriveMotorbike"));
const DriveContainer = lazy(() => import("@/pages/Drive/DriveContainer"));
const Leaderboard = lazy(() => import("@/pages/Leaderboard"));
const Certificates = lazy(() => import("@/pages/Certificates"));
const Verify = lazy(() => import("@/pages/Verify"));
const Teacher = lazy(() => import("@/pages/Teacher/Teacher"));
const Login = lazy(() => import("@/pages/Login"));
const Profile = lazy(() => import("@/pages/Profile"));
const Privacy = lazy(() => import("@/pages/Privacy"));
const Credits = lazy(() => import("@/pages/Credits"));
const Admin = lazy(() => import("@/pages/Admin"));
const NotFound = lazy(() => import("@/pages/NotFound"));

export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: "kien-thuc", element: <KnowledgeList /> },
      { path: "kien-thuc/:slug", element: <Lesson /> },
      { path: "chuyen-de/diem-mu", element: <BlindSpot /> },
      { path: "choi", element: <PlayMap /> },
      { path: "choi/:levelId", element: <PlayLevel /> },
      // Chế độ lái xe góc nhìn thứ nhất (bản thử nghiệm, chưa có trên menu):
      // chọn vai → vai xe máy (GĐ3), vai tài xế container (GĐ4); trang demo giao thông nhìn từ trên cao (GĐ1–2)
      { path: "choi/lai-xe", element: <DriveRoles /> },
      { path: "choi/lai-xe/xe-may", element: <DriveMotorbike /> },
      { path: "choi/lai-xe/container", element: <DriveContainer /> },
      { path: "choi/lai-xe/demo", element: <TrafficDemo /> },
      { path: "xep-hang", element: <Leaderboard /> },
      { path: "chung-nhan", element: <Certificates /> },
      { path: "tra-cuu", element: <Verify /> },
      { path: "verify/:code", element: <Verify /> },
      { path: "giao-vien", element: <Teacher /> },
      { path: "admin", element: <Admin /> },
      { path: "dang-nhap", element: <Login /> },
      { path: "ho-so", element: <Profile /> },
      { path: "quyen-rieng-tu", element: <Privacy /> },
      { path: "nguon", element: <Credits /> },
      { path: "*", element: <NotFound /> },
    ],
  },
]);
