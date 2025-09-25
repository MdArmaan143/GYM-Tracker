import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import {
  Users,
  UserPlus,
  Search,
  Trophy,
  Heart,
  MessageCircle,
  Share2,
  Medal,
  Target,
  Flame,
  TrendingUp
} from "lucide-react";
import { Input as TextInput } from "@/components/ui/input";

const friends = [
  {
    id: 1,
    name: "Sarah Johnson",
    avatar: "/placeholder.svg",
    streak: 23,
    lastWorkout: "2 hours ago",
    status: "online",
    mutualFriends: 5
  },
  {
    id: 2,
    name: "Mike Chen", 
    avatar: "/placeholder.svg",
    streak: 45,
    lastWorkout: "1 day ago",
    status: "offline",
    mutualFriends: 3
  },
  {
    id: 3,
    name: "Emma Wilson",
    avatar: "/placeholder.svg",
    streak: 12,
    lastWorkout: "3 hours ago",
    status: "online",
    mutualFriends: 8
  }
];

const activities = [
  {
    id: 1,
    user: "Sarah Johnson",
    avatar: "/placeholder.svg",
    action: "completed a",
    target: "45-minute HIIT workout",
    time: "2 hours ago",
    likes: 12,
    comments: 3,
    type: "workout"
  },
  {
    id: 2,
    user: "Mike Chen",
    avatar: "/placeholder.svg",
    action: "achieved a new PR:",
    target: "Deadlift 120kg",
    time: "1 day ago",
    likes: 25,
    comments: 7,
    type: "achievement"
  },
  {
    id: 3,
    user: "Emma Wilson",
    avatar: "/placeholder.svg",
    action: "completed",
    target: "30-day workout streak",
    time: "2 days ago",
    likes: 34,
    comments: 12,
    type: "milestone"
  }
];

const leaderboards = [
  {
    rank: 1,
    name: "Alex Rodriguez",
    avatar: "/placeholder.svg",
    score: 2847,
    metric: "calories burned",
    badge: "gold"
  },
  {
    rank: 2,
    name: "You",
    avatar: "/placeholder.svg",
    score: 2340,
    metric: "calories burned",
    badge: "silver"
  },
  {
    rank: 3,
    name: "Lisa Park",
    avatar: "/placeholder.svg",
    score: 2156,
    metric: "calories burned",
    badge: "bronze"
  },
  {
    rank: 4,
    name: "James Wilson",
    avatar: "/placeholder.svg",
    score: 1998,
    metric: "calories burned",
    badge: null
  }
];

export default function Social() {
  const [searchQuery, setSearchQuery] = useState("");
  const queryClient = useQueryClient();
  const { data: posts, isLoading, error } = useQuery({
    queryKey: ["posts"],
    queryFn: async () => (await api.get("/social/posts")).data,
    retry: false,
  });

  const createPost = useMutation({
    mutationFn: async () => (await api.post("/social/posts", { text: "Feeling great!" })).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["posts"] })
  });

  const like = useMutation({
    mutationFn: async (id: string) => (await api.post(`/social/posts/${id}/like`)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["posts"] })
  });

  const unlike = useMutation({
    mutationFn: async (id: string) => (await api.post(`/social/posts/${id}/unlike`)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["posts"] })
  });

  const comment = useMutation({
    mutationFn: async ({ id, text }: { id: string; text: string }) => (await api.post(`/social/posts/${id}/comments`, { text })).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["posts"] })
  });

  const getStatusColor = (status: string) => {
    return status === "online" ? "bg-green-500" : "bg-gray-400";
  };

  const getBadgeColor = (badge: string | null) => {
    switch (badge) {
      case "gold":
        return "text-yellow-500";
      case "silver":
        return "text-gray-400";
      case "bronze":
        return "text-amber-600";
      default:
        return "text-muted-foreground";
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 lg:p-6">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Social</h1>
            <p className="text-muted-foreground">Connect with friends and stay motivated together</p>
          </div>
          <div className="flex items-center space-x-2">
            <TextInput placeholder="What's on your mind?" onKeyDown={(e) => {
              if (e.key === 'Enter') {
                const text = (e.target as HTMLInputElement).value.trim();
                if (text) createPost.mutateAsync().then(() => { (e.target as HTMLInputElement).value = ''; });
              }
            }} className="max-w-sm" />
            <Button variant="energy" size="lg" onClick={() => createPost.mutate()}>
              <UserPlus className="h-5 w-5 mr-2" />
              Post
            </Button>
          </div>
        </div>

        <div className="text-sm text-muted-foreground">
          {isLoading && <div>Loading feed...</div>}
          {error && <div className="text-red-500">Failed to load feed</div>}
          {!!posts && <div>Feed posts: {posts.length}</div>}
        </div>

        {!!posts && posts.length > 0 && (
          <div className="space-y-3">
            {posts.map((p: any) => (
              <div key={p._id} className="border rounded p-2 space-y-2">
                <div className="text-sm font-medium">{p.user?.name || "User"}</div>
                <div className="text-sm">{(p.comments && p.comments.length > 0) ? p.comments[p.comments.length - 1].text : (p.text || "")}</div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => like.mutate(p._id)}>Like ({p.likes?.length || 0})</Button>
                  <Button variant="outline" size="sm" onClick={() => unlike.mutate(p._id)}>Unlike</Button>
                </div>
                <div className="flex items-center gap-2">
                  <input className="border rounded px-2 py-1 text-sm" placeholder="Write a comment" onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      const target = e.target as HTMLInputElement;
                      const text = target.value.trim();
                      if (text) comment.mutate({ id: p._id, text });
                      target.value = '';
                    }
                  }} />
                </div>
                <div className="space-y-1">
                  {(p.comments || []).map((c: any) => (
                    <div key={c._id} className="text-xs text-muted-foreground">{c.text}</div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search friends..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        <Tabs defaultValue="feed" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="feed">Activity Feed</TabsTrigger>
            <TabsTrigger value="friends">Friends</TabsTrigger>
            <TabsTrigger value="leaderboards">Leaderboards</TabsTrigger>
          </TabsList>

          <TabsContent value="feed" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Activity Feed */}
              <div className="lg:col-span-2 space-y-4">
                {activities.map((activity) => (
                  <Card key={activity.id} className="shadow-card">
                    <CardContent className="p-4">
                      <div className="flex items-start space-x-3">
                        <Avatar className="w-10 h-10">
                          <AvatarImage src={activity.avatar} />
                          <AvatarFallback>{activity.user.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <span className="font-semibold">{activity.user}</span>
                            <span className="text-muted-foreground">{activity.action}</span>
                            <span className="font-medium text-primary">{activity.target}</span>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3">{activity.time}</p>
                          <div className="flex items-center space-x-4">
                            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary">
                              <Heart className="h-4 w-4 mr-1" />
                              {activity.likes}
                            </Button>
                            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary">
                              <MessageCircle className="h-4 w-4 mr-1" />
                              {activity.comments}
                            </Button>
                            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary">
                              <Share2 className="h-4 w-4 mr-1" />
                              Share
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Sidebar */}
              <div className="space-y-4">
                <Card className="shadow-card">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Trophy className="h-5 w-5 text-primary" />
                      <span>Your Stats</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="text-center space-y-2">
                      <div className="text-2xl font-bold text-primary">47</div>
                      <div className="text-sm text-muted-foreground">Day Streak</div>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-center">
                      <div>
                        <div className="text-lg font-semibold">156</div>
                        <div className="text-xs text-muted-foreground">Workouts</div>
                      </div>
                      <div>
                        <div className="text-lg font-semibold">23</div>
                        <div className="text-xs text-muted-foreground">Friends</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="shadow-card">
                  <CardHeader>
                    <CardTitle className="text-lg">Challenges</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="p-3 bg-gradient-primary rounded-lg text-primary-foreground">
                        <div className="font-semibold text-sm">Weekly Step Challenge</div>
                        <div className="text-xs opacity-90">3 days left</div>
                      </div>
                      <div className="p-3 bg-gradient-energy rounded-lg text-energy-foreground">
                        <div className="font-semibold text-sm">March Madness</div>
                        <div className="text-xs opacity-90">15 days left</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="friends" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {friends.map((friend) => (
                <Card key={friend.id} className="shadow-card">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="relative">
                          <Avatar className="w-12 h-12">
                            <AvatarImage src={friend.avatar} />
                            <AvatarFallback>{friend.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                          </Avatar>
                          <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-background ${getStatusColor(friend.status)}`} />
                        </div>
                        <div>
                          <h3 className="font-semibold">{friend.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            {friend.mutualFriends} mutual friends
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center space-x-1 text-sm">
                          <Flame className="h-4 w-4 text-secondary" />
                          <span className="font-medium">{friend.streak}</span>
                        </div>
                        <p className="text-xs text-muted-foreground">{friend.lastWorkout}</p>
                      </div>
                    </div>
                    <div className="mt-3 flex space-x-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        <MessageCircle className="h-4 w-4 mr-2" />
                        Message
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1">
                        <Target className="h-4 w-4 mr-2" />
                        Challenge
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="leaderboards" className="space-y-4">
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Medal className="h-5 w-5 text-primary" />
                  <span>Weekly Leaderboard - Calories Burned</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {leaderboards.map((entry) => (
                    <div key={entry.rank} className={`flex items-center justify-between p-3 rounded-lg ${
                      entry.name === "You" ? "bg-gradient-primary text-primary-foreground" : "bg-muted/30"
                    }`}>
                      <div className="flex items-center space-x-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                          entry.badge ? getBadgeColor(entry.badge) : "text-muted-foreground"
                        }`}>
                          {entry.rank === 1 ? "🥇" : entry.rank === 2 ? "🥈" : entry.rank === 3 ? "🥉" : entry.rank}
                        </div>
                        <Avatar className="w-8 h-8">
                          <AvatarImage src={entry.avatar} />
                          <AvatarFallback>{entry.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                        </Avatar>
                        <span className="font-semibold">{entry.name}</span>
                      </div>
                      <div className="text-right">
                        <div className="font-bold">{entry.score.toLocaleString()}</div>
                        <div className={`text-xs ${entry.name === "You" ? "opacity-80" : "text-muted-foreground"}`}>
                          {entry.metric}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <Card className="shadow-card">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-primary">🥈</div>
                  <div className="text-sm text-muted-foreground mt-1">Your Best Rank</div>
                  <div className="text-lg font-semibold">2nd Place</div>
                </CardContent>
              </Card>
              <Card className="shadow-card">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-secondary">507</div>
                  <div className="text-sm text-muted-foreground mt-1">Calories Behind #1</div>
                </CardContent>
              </Card>
              <Card className="shadow-card">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-accent">5</div>
                  <div className="text-sm text-muted-foreground mt-1">Days Left</div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}