import React, { useState } from 'react';
import { Layout as AntLayout, Menu, Button, Avatar, Dropdown, Typography, Space } from 'antd';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  DashboardOutlined,
  UserOutlined,
  DollarOutlined,
  FileTextOutlined,
  SettingOutlined,
  LogoutOutlined,
  UserSwitchOutlined,
} from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';
import { UserRole } from '../types';

const { Header, Sider, Content } = AntLayout;
const { Text } = Typography;

const Layout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout, hasRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: 'Profile',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Logout',
      onClick: handleLogout,
    },
  ];

  const menuItems = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: 'Dashboard',
    },
    {
      key: '/customers',
      icon: <UserOutlined />,
      label: 'Customers',
    },
    {
      key: '/transactions',
      icon: <DollarOutlined />,
      label: 'Transactions',
    },
    {
      key: '/reports',
      icon: <FileTextOutlined />,
      label: 'Reports',
    },
    ...(hasRole(UserRole.SUPER_ADMIN) ? [{
      key: '/users',
      icon: <UserSwitchOutlined />,
      label: 'Users',
    }] : []),
  ];

  const selectedKey = menuItems.find(item =>
    location.pathname.startsWith(item.key)
  )?.key || '/dashboard';

  return (
    <AntLayout className="min-h-screen">
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        className="bg-white border-r border-gray-200"
        width={250}
      >
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">I</span>
            </div>
            {!collapsed && (
              <div>
                <Text className="text-lg font-semibold text-gray-800">ISP Billing</Text>
                <Text className="block text-xs text-gray-500">Management System</Text>
              </div>
            )}
          </div>
        </div>

        <Menu
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={handleMenuClick}
          className="border-0"
          style={{ height: 'calc(100vh - 80px)' }}
        />
      </Sider>

      <AntLayout>
        <Header className="bg-white border-b border-gray-200 px-6 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
              className="text-gray-600 hover:text-gray-800"
            />
            <Text className="text-lg font-medium text-gray-800 hidden md:block">
              {menuItems.find(item => item.key === selectedKey)?.label}
            </Text>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden md:block text-right">
              <Text className="block text-sm font-medium text-gray-800">
                {user?.username}
              </Text>
              <Text className="text-xs text-gray-500 capitalize">
                {user?.role.replace('_', ' ').toLowerCase()}
              </Text>
            </div>

            <Dropdown
              menu={{ items: userMenuItems }}
              placement="bottomRight"
              arrow
            >
              <Button
                type="text"
                className="flex items-center space-x-2 hover:bg-gray-100 rounded-lg px-3 py-2"
              >
                <Avatar
                  size="small"
                  icon={<UserOutlined />}
                  className="bg-blue-500"
                />
                <span className="hidden md:block text-gray-700">
                  {user?.username}
                </span>
              </Button>
            </Dropdown>
          </div>
        </Header>

        <Content className="bg-gray-50 min-h-screen">
          <div className="p-6">
            <Outlet />
          </div>
        </Content>
      </AntLayout>
    </AntLayout>
  );
};

export default Layout;