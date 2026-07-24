import DashboardLayout from "../layout/DashboardLayout";

const Transactions = () => {
  return (
    <DashboardLayout>
      <div className="flex items-center justify-center h-full min-h-[calc(100vh-64px)]">
        <h1 className="text-4xl font-bold text-text-base tracking-tight">Transactions</h1>
      </div>
    </DashboardLayout>
  );
};

export default Transactions;
