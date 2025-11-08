import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Users,
  Vote,
  TrendingUp,
  Activity,
  Shield,
} from "lucide-react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const candidates = [
  { id: "1", name: "Sarah Johnson", party: "Progressive Alliance" },
  { id: "2", name: "Michael Chen", party: "Unity Party" },
  { id: "3", name: "David Thompson", party: "Conservative Union" },
];

const COLORS = ["#1E3A8A", "#3B82F6", "#10B981", "#F59E0B"];

export function AdminDashboard() {
  const [stats, setStats] = useState({
    totalVotes: 0,
    registeredVoters: 0,
    verifiedVoters: 0,
    voterTurnout: 0,
  });
  const [candidateData, setCandidateData] = useState([]);
  const [voteTrendData, setVoteTrendData] = useState([]);

  useEffect(() => {
    const updateStats = () => {
      const registeredUsers = JSON.parse(localStorage.getItem("registered_users") || "[]");
      const verifications = JSON.parse(localStorage.getItem("verifications") || "[]");
      const votes = JSON.parse(localStorage.getItem("votes") || "[]");

      const registeredCount = registeredUsers.length;
      const verifiedCount = verifications.length;
      const totalVotes = votes.length;
      const turnout = registeredCount > 0 ? ((totalVotes / registeredCount) * 100).toFixed(1) : 0;

      const voteCounts = {};
      votes.forEach((vote) => {
        voteCounts[vote.candidateId] = (voteCounts[vote.candidateId] || 0) + 1;
      });

      const candidateStats = candidates.map((candidate) => ({
        name: candidate.name,
        votes: voteCounts[candidate.id] || 0,
        party: candidate.party,
      }));

      const now = new Date();
      const trendData = [];
      for (let i = 5; i >= 0; i--) {
        const time = new Date(now.getTime() - i * 60 * 60 * 1000);
        const hourVotes = votes.filter((vote) => {
          const voteTime = new Date(vote.timestamp);
          return voteTime >= new Date(time.getTime() - 60 * 60 * 1000) && voteTime < time;
        }).length;
        trendData.push({
          time: time.getHours().toString().padStart(2, "0") + ":00",
          votes: hourVotes,
        });
      }

      setStats({
        totalVotes,
        registeredVoters: registeredCount,
        verifiedVoters: verifiedCount,
        voterTurnout: parseFloat(turnout),
      });
      setCandidateData(candidateStats);
      setVoteTrendData(trendData);
    };

    updateStats();
    const interval = setInterval(updateStats, 5000);
    return () => clearInterval(interval);
  }, []);

  const statsCards = [
    { label: "Total Votes", value: stats.totalVotes.toLocaleString(), icon: Vote, color: "text-blue-600" },
    { label: "Registered Voters", value: stats.registeredVoters.toLocaleString(), icon: Users, color: "text-green-600" },
    { label: "Verified Voters", value: stats.verifiedVoters.toLocaleString(), icon: Shield, color: "text-purple-600" },
    { label: "Voter Turnout", value: `${stats.voterTurnout}%`, icon: TrendingUp, color: "text-orange-600" },
  ];

  return (
    <div className="space-y-6 p-4">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
        <p className="text-gray-600">Overview of election statistics and system activity.</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: index * 0.1 }}>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-sm mb-1">{stat.label}</p>
                      <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
                    </div>
                    <Icon className={`h-10 w-10 ${stat.color} opacity-30`} />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Line Chart */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
          <Card>
            <CardHeader>
              <CardTitle>Voting Trends</CardTitle>
              <CardDescription>Real-time vote accumulation (last 6 hours)</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={voteTrendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="votes" stroke="#2563EB" strokeWidth={2} name="Votes" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Pie Chart */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
          <Card>
            <CardHeader>
              <CardTitle>Vote Distribution</CardTitle>
              <CardDescription>Votes by candidate</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={candidateData} cx="50%" cy="50%" labelLine={false} outerRadius={90} dataKey="votes"
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}>
                    {candidateData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Bar Chart */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        <Card>
          <CardHeader>
            <CardTitle>Candidate Performance</CardTitle>
            <CardDescription>Current vote counts by candidate</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={candidateData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(v) => v.toLocaleString()} />
                <Legend />
                <Bar dataKey="votes" fill="#2563EB" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
