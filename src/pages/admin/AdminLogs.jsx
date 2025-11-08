import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useState } from "react";

const mockLogs = [
  {
    id: "1",
    timestamp: "2024-01-20 14:30:25",
    action: "Vote Submitted",
    user: "john.doe@example.com",
    type: "vote",
    details: "Vote cast for candidate: Sarah Johnson",
  },
  {
    id: "2",
    timestamp: "2024-01-20 14:28:10",
    action: "Candidate Added",
    user: "admin@example.com",
    type: "admin",
    details: 'New candidate "Michael Chen" added to election',
  },
  {
    id: "3",
    timestamp: "2024-01-20 14:25:45",
    action: "System Backup",
    user: "System",
    type: "system",
    details: "Automated backup completed successfully",
  },
  {
    id: "4",
    timestamp: "2024-01-20 14:20:15",
    action: "Failed Login Attempt",
    user: "unknown@example.com",
    type: "security",
    details: "Multiple failed login attempts detected",
  },
  {
    id: "5",
    timestamp: "2024-01-20 14:15:30",
    action: "Voter Approved",
    user: "admin@example.com",
    type: "admin",
    details: "Voter registration approved for: jane.smith@example.com",
  },
  {
    id: "6",
    timestamp: "2024-01-20 14:10:00",
    action: "Vote Submitted",
    user: "alice.williams@example.com",
    type: "vote",
    details: "Vote cast for candidate: Michael Chen",
  },
];

export function AdminLogs() {
  const [logs] = useState(mockLogs);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.details.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === "all" || log.type === filterType;
    return matchesSearch && matchesType;
  });

  const getTypeBadge = (type) => {
    const styles = {
      vote: "bg-blue-100 text-blue-700",
      admin: "bg-green-100 text-green-700",
      system: "bg-gray-200 text-gray-700",
      security: "bg-red-100 text-red-700",
    };
    return (
      <span
        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold ${styles[type]}`}
      >
        {type.charAt(0).toUpperCase() + type.slice(1)}
      </span>
    );
  };

  return (
    <div className="space-y-6 p-4">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h1 className="text-3xl font-bold text-gray-900 mb-2">System Logs</h1>
        <p className="text-gray-600">
          Monitor system activity, votes, and administrative actions.
        </p>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="flex flex-col md:flex-row gap-4"
      >
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 h-5 w-5" />
          <Input
            type="text"
            placeholder="Search logs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-12"
          />
        </div>
        <div className="flex gap-2">
          {["all", "vote", "admin", "security"].map((type) => (
            <button
              key={type}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filterType === type
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
              onClick={() => setFilterType(type)}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Logs Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>Activity Log</CardTitle>
            <CardDescription>
              {filteredLogs.length} log entry(s) found
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-gray-800">
                      Timestamp
                    </th>
                    <th className="text-left py-3 px-4 text-gray-800">Action</th>
                    <th className="text-left py-3 px-4 text-gray-800">User</th>
                    <th className="text-left py-3 px-4 text-gray-800">Type</th>
                    <th className="text-left py-3 px-4 text-gray-800">
                      Details
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLogs.map((log) => (
                    <tr
                      key={log.id}
                      className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                    >
                      <td className="py-3 px-4 text-gray-600 text-sm">
                        {log.timestamp}
                      </td>
                      <td className="py-3 px-4 font-medium text-gray-900">
                        {log.action}
                      </td>
                      <td className="py-3 px-4 text-gray-600">{log.user}</td>
                      <td className="py-3 px-4">{getTypeBadge(log.type)}</td>
                      <td className="py-3 px-4 text-gray-600 text-sm">
                        {log.details}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
