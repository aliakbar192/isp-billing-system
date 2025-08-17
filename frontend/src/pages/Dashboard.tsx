import React, { useState, useEffect } from "react";
import {
  Card,
  Row,
  Col,
  Statistic,
  Table,
  Button,
  message,
  Typography,
  Tag,
  Space,
} from "antd";
import {
  UserOutlined,
  DollarOutlined,
  FileTextOutlined,
  AlertOutlined,
  EyeOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { Customer, BillingSummary } from "../types";
import { ColumnsType } from "antd/es/table";

const { Title, Text } = Typography;

const Dashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [billingSummary, setBillingSummary] = useState<BillingSummary | null>(
    null
  );
  const [customersWithBills, setCustomersWithBills] = useState<Customer[]>([]);
  const { user, hasRole } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [summary, customers] = await Promise.all([
        api.getBillingSummary(),
        api.getCustomersWithRemainingBills(),
      ]);
      setBillingSummary(summary);
      setCustomersWithBills(customers);
    } catch (error) {
      message.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const customerColumns: ColumnsType<Customer> = [
    {
      title: "Customer Name",
      dataIndex: "name",
      key: "name",
      render: (text: string, record: Customer) => (
        <div>
          <div className="font-medium text-gray-900">{text}</div>
          <div className="text-sm text-gray-500">{record.phoneNumber}</div>
        </div>
      ),
    },
    {
      title: "Package",
      dataIndex: "package",
      key: "package",
      responsive: ["md"],
    },
    {
      title: "Monthly Amount",
      dataIndex: "monthlyAmount",
      key: "monthlyAmount",
      render: (amount: number) => (
        <span className="font-medium text-green-600">${amount.toFixed(2)}</span>
      ),
      responsive: ["lg"],
    },
    {
      title: "Remaining Bill",
      dataIndex: "remainingBill",
      key: "remainingBill",
      render: (amount: number) => (
        <span
          className={`font-bold ${
            amount > 0 ? "text-red-600" : "text-green-600"
          }`}
        >
          ${amount.toFixed(2)}
        </span>
      ),
      sorter: (a, b) => a.remainingBill - b.remainingBill,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: string) => (
        <Tag color={status === "active" ? "green" : "red"}>
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </Tag>
      ),
      responsive: ["md"],
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <Space>
          <Button
            type="primary"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => navigate(`/customers/${record._id}`)}
          >
            View
          </Button>
          <Button
            size="small"
            icon={<PlusOutlined />}
            onClick={() =>
              navigate(`/transactions/new?customerId=${record._id}`)
            }
          >
            Add Transaction
          </Button>
        </Space>
      ),
    },
  ];

  const mobileCustomerColumns = [
    {
      title: "Customer",
      key: "customer",
      render: (_: any, record: Customer) => (
        <div className="space-y-2">
          <div className="font-medium text-gray-900">{record.name}</div>
          <div className="text-sm text-gray-500">{record.phoneNumber}</div>
          <div className="text-sm text-gray-500">{record.package}</div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">
              Monthly: ${record.monthlyAmount}
            </span>
            <span
              className={`font-bold ${
                record.remainingBill > 0 ? "text-red-600" : "text-green-600"
              }`}
            >
              Due: ${record.remainingBill.toFixed(2)}
            </span>
          </div>
          <div className="flex space-x-2">
            <Button
              type="primary"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => navigate(`/customers/${record._id}`)}
            >
              View
            </Button>
            <Button
              size="small"
              icon={<PlusOutlined />}
              onClick={() =>
                navigate(`/transactions/new?customerId=${record._id}`)
              }
            >
              Add Transaction
            </Button>
          </div>
        </div>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <Text>Loading dashboard...</Text>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Title level={1} className="text-gray-800 mb-2">
            Welcome back, {user?.username}!
          </Title>
          <Text className="text-gray-600">
            Here's an overview of your ISP billing system
          </Text>
        </div>

        {/* Stats Cards */}
        <Row gutter={[16, 16]} className="mb-8">
          <Col xs={24} sm={12} lg={6}>
            <Card className="text-center border-0 shadow-sm hover:shadow-md transition-shadow">
              <Statistic
                title="Total Customers"
                value={billingSummary?.totalCustomers || 0}
                prefix={<UserOutlined className="text-blue-500" />}
                valueStyle={{ color: "#3b82f6" }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card className="text-center border-0 shadow-sm hover:shadow-md transition-shadow">
              <Statistic
                title="Monthly Revenue"
                value={billingSummary?.totalMonthlyRevenue || 0}
                prefix={<DollarOutlined className="text-green-500" />}
                valueStyle={{ color: "#10b981" }}
                precision={2}
                suffix="$"
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card className="text-center border-0 shadow-sm hover:shadow-md transition-shadow">
              <Statistic
                title="Total Discounts"
                value={billingSummary?.totalDiscounts || 0}
                prefix={<FileTextOutlined className="text-yellow-500" />}
                valueStyle={{ color: "#f59e0b" }}
                precision={2}
                suffix="$"
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card className="text-center border-0 shadow-sm hover:shadow-md transition-shadow">
              <Statistic
                title="Outstanding Bills"
                value={billingSummary?.totalRemainingBills || 0}
                prefix={<AlertOutlined className="text-red-500" />}
                valueStyle={{ color: "#ef4444" }}
                precision={2}
                suffix="$"
              />
            </Card>
          </Col>
        </Row>

        {/* Quick Actions */}
        <Row gutter={[16, 16]} className="mb-8">
          <Col xs={24} md={8}>
            <Card
              className="text-center border-0 shadow-sm hover:shadow-md transition-all cursor-pointer"
              onClick={() => navigate("/customers/new")}
            >
              <PlusOutlined className="text-4xl text-blue-500 mb-4" />
              <Title level={4} className="text-gray-800 mb-2">
                Add New Customer
              </Title>
              <Text className="text-gray-600">
                Create a new customer account
              </Text>
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card
              className="text-center border-0 shadow-sm hover:shadow-md transition-all cursor-pointer"
              onClick={() => navigate("/transactions/new")}
            >
              <DollarOutlined className="text-4xl text-green-500 mb-4" />
              <Title level={4} className="text-gray-800 mb-2">
                Record Payment
              </Title>
              <Text className="text-gray-600">Add payment or extra charge</Text>
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card
              className="text-center border-0 shadow-sm hover:shadow-md transition-all cursor-pointer"
              onClick={() => navigate("/reports")}
            >
              <FileTextOutlined className="text-4xl text-purple-500 mb-4" />
              <Title level={4} className="text-gray-800 mb-2">
                View Reports
              </Title>
              <Text className="text-gray-600">Generate and export reports</Text>
            </Card>
          </Col>
        </Row>

        {/* Customers with Outstanding Bills */}
        <Card
          title={
            <div className="flex items-center justify-between">
              <span>Customers with Outstanding Bills</span>
              <Button
                type="primary"
                onClick={() => navigate("/customers")}
                className="hidden md:block"
              >
                View All Customers
              </Button>
            </div>
          }
          className="shadow-sm"
        >
          <Table
            columns={
              window.innerWidth < 768 ? mobileCustomerColumns : customerColumns
            }
            dataSource={customersWithBills}
            rowKey="_id"
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} of ${total} customers`,
            }}
            scroll={{ x: "max-content" }}
            className="responsive-table"
          />
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
