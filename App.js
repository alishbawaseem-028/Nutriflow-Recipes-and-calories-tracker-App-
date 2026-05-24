// ====================== NUTRIFLOW - FIREBASE REALTIME DATABASE ======================

import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// ====================== FIREBASE CONFIG ======================
const FIREBASE_URL = "https://nutriflow1-a4def-default-rtdb.firebaseio.com/";

// ====================== DEFAULT DATA ======================
const DEFAULT_USER = {
  name: "Alishba Waseem",
  age: 21,
  gender: "Female",
  weight: 58,
  goalWeight: 52,
  height: 173,
  activityLevel: "Moderate",
  dailyCalorieGoal: 2077,
};

const DEFAULT_FOOD_ENTRIES = [
  { id: 1, name: "Oatmeal with berries", calories: 280, time: "Breakfast • 8:15 AM" },
  { id: 2, name: "Chicken wrap lunch", calories: 430, time: "Lunch • 1:45 PM" },
];

const DEFAULT_FRIDGE_ITEMS = [
  { id: 1, name: "Spinach", bought: "2026-05-10", expiry: "2026-05-15 12:00 PM", quantity: "1 bunch" },
  { id: 2, name: "Almond milk", bought: "2026-05-08", expiry: "2026-05-03 11:59 PM", quantity: "1L" },
];

// ====================== APP ======================
export default function App() {
  // ── App States ─────────────────────────────────────────────────────────────
  const [user, setUser] = useState(DEFAULT_USER);
  const [caloriesEaten, setCaloriesEaten] = useState(710);
  const [waterIntake, setWaterIntake] = useState(630);
  const [macros, setMacros] = useState({ carbs: 74, protein: 37, fat: 23 });
  const [foodEntries, setFoodEntries] = useState(DEFAULT_FOOD_ENTRIES);
  const [fridgeItems, setFridgeItems] = useState(DEFAULT_FRIDGE_ITEMS);
  const [dataLoading, setDataLoading] = useState(false);

  // ── Input States ───────────────────────────────────────────────────────────
  const [newFoodName, setNewFoodName] = useState("");
  const [newFoodCals, setNewFoodCals] = useState("");
  const [newFoodCarbs, setNewFoodCarbs] = useState("");
  const [newFoodProtein, setNewFoodProtein] = useState("");
  const [newFoodFat, setNewFoodFat] = useState("");

  const [newFridgeItem, setNewFridgeItem] = useState("");
  const [newFridgeExpiry, setNewFridgeExpiry] = useState("");

  // ── Recipes & Navigation ───────────────────────────────────────────────────
  const [recipes] = useState([
    { id: 1, name: "Avocado Toast", time: "10 min", cals: 320, type: "Breakfast" },
    { id: 2, name: "Quinoa Salad", time: "15 min", cals: 410, type: "Lunch" },
    { id: 3, name: "Lemon Herb Chicken", time: "30 min", cals: 450, type: "Dinner" },
    { id: 4, name: "Greek Yogurt Bowl", time: "5 min", cals: 250, type: "Breakfast" },
  ]);

  const [searchRecipe, setSearchRecipe] = useState("");
  const [filterType, setFilterType] = useState("All types");
  const [currentTab, setCurrentTab] = useState("Dashboard");

  // ── Derived Values ─────────────────────────────────────────────────────────
  const weightToLose = Math.max(0, user.weight - user.goalWeight);
  const estimatedWeeks = (weightToLose / 0.5).toFixed(1);
  const estimatedMonths = (weightToLose / 2.15).toFixed(1);
  const recommendedWater = Math.round(user.weight * 35);
  const remainingCalories = user.dailyCalorieGoal - caloriesEaten;

  const filteredRecipes = recipes.filter(
    (r) =>
      r.name.toLowerCase().includes(searchRecipe.toLowerCase()) &&
      (filterType === "All types" || r.type === filterType)
  );

  // ====================== FIREBASE HELPER FUNCTIONS ======================
  const fetchFromFirebase = async (path) => {
    try {
      const response = await fetch(`${FIREBASE_URL}${path}.json`);
      if (!response.ok) return null;
      return await response.json();
    } catch (error) {
      console.log("Fetch error:", error);
      return null;
    }
  };

  const saveToFirebase = async (path, data) => {
    try {
      await fetch(`${FIREBASE_URL}${path}.json`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
    } catch (error) {
      console.log("Save error:", error);
    }
  };

  // ====================== LOAD DATA FROM FIREBASE ======================
  useEffect(() => {
    const loadAllData = async () => {
      setDataLoading(true);
      try {
        const dashData = await fetchFromFirebase("dashboard");
        if (dashData) {
          if (dashData.caloriesEaten !== undefined) setCaloriesEaten(dashData.caloriesEaten);
          if (dashData.waterIntake !== undefined) setWaterIntake(dashData.waterIntake);
          if (dashData.macros) setMacros(dashData.macros);
        }

        const userData = await fetchFromFirebase("user");
        if (userData) setUser(userData);

        const foodData = await fetchFromFirebase("foodEntries");
        if (foodData && Array.isArray(foodData)) setFoodEntries(foodData);

        const fridgeData = await fetchFromFirebase("fridgeItems");
        if (fridgeData && Array.isArray(fridgeData)) setFridgeItems(fridgeData);
      } catch (e) {
        console.log("Error loading data from Firebase:", e.message);
      } finally {
        setDataLoading(false);
      }
    };

    loadAllData();
  }, []);

  // ====================== SAVE FUNCTIONS ======================
  const saveDashboard = async (cals, water, mac) => {
    await saveToFirebase("dashboard", {
      caloriesEaten: cals,
      waterIntake: water,
      macros: mac,
    });
  };

  const saveUserProfile = async (data) => {
    await saveToFirebase("user", data);
  };

  const saveFoodLog = async (entries) => {
    await saveToFirebase("foodEntries", entries);
  };

  const saveFridgeItems = async (items) => {
    await saveToFirebase("fridgeItems", items);
  };

  // ====================== ACTIONS ======================
  const addFoodEntry = () => {
    const cals = parseInt(newFoodCals);
    if (!newFoodName || isNaN(cals)) {
      Alert.alert("Error", "Enter a valid food name and calories.");
      return;
    }

    const entry = { id: Date.now(), name: newFoodName, calories: cals, time: "Just now" };
    const updated = [entry, ...foodEntries];
    const newCals = caloriesEaten + cals;

    const newMacros = {
      carbs: macros.carbs + (parseInt(newFoodCarbs) || Math.floor(Math.random() * 20)),
      protein: macros.protein + (parseInt(newFoodProtein) || Math.floor(Math.random() * 15)),
      fat: macros.fat + (parseInt(newFoodFat) || Math.floor(Math.random() * 10)),
    };

    setFoodEntries(updated);
    setCaloriesEaten(newCals);
    setMacros(newMacros);

    saveFoodLog(updated);
    saveDashboard(newCals, waterIntake, newMacros);

    setNewFoodName(""); setNewFoodCals(""); setNewFoodCarbs(""); setNewFoodProtein(""); setNewFoodFat("");
    Alert.alert("✅ Saved", "Meal added successfully!");
  };

  const deleteFoodEntry = (id, cals) => {
    const updated = foodEntries.filter((i) => i.id !== id);
    const newCals = Math.max(0, caloriesEaten - cals);

    setFoodEntries(updated);
    setCaloriesEaten(newCals);
    saveFoodLog(updated);
    saveDashboard(newCals, waterIntake, macros);
  };

  const addWater = () => {
    const w = waterIntake + 250;
    setWaterIntake(w);
    saveDashboard(caloriesEaten, w, macros);
  };

  const addFridgeItem = () => {
    if (!newFridgeItem || !newFridgeExpiry) {
      Alert.alert("Error", "Enter item name and expiry date.");
      return;
    }

    const item = {
      id: Date.now(),
      name: newFridgeItem,
      bought: new Date().toISOString().split("T")[0],
      expiry: `${newFridgeExpiry} 11:59 PM`,
      quantity: "1",
    };

    const updated = [item, ...fridgeItems];
    setFridgeItems(updated);
    saveFridgeItems(updated);

    setNewFridgeItem("");
    setNewFridgeExpiry("");
    Alert.alert("✅ Saved", "Item added to fridge!");
  };

  const deleteFridgeItem = (id) => {
    const updated = fridgeItems.filter((i) => i.id !== id);
    setFridgeItems(updated);
    saveFridgeItems(updated);
  };

  const updateUser = (newUserData) => {
    setUser(newUserData);
    saveUserProfile(newUserData);
  };

 // ====================== MAIN UI ======================
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"} 
        style={{ flex: 1 }}
      >

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.appTitle}>NutriFlow</Text>
          <Text style={styles.subtitle}>Your personal nutrition companion</Text>
        </View>

        {dataLoading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#6B46C1" />
            <Text style={{ color: "#6B7280", marginTop: 12 }}>Loading your data…</Text>
          </View>
        ) : (
          <ScrollView 
            style={{ flex: 1 }} 
            contentContainerStyle={styles.scrollContent} 
            showsVerticalScrollIndicator={false}
          >
            
            {/* Dashboard */}
            {currentTab === "Dashboard" && (
              <>
                <Text style={styles.greeting}>Hello, {user.name.split(" ")[0]} 👋</Text>
                <Text style={styles.subGreeting}>Today's nutrition</Text>

                <View style={styles.card}>
                  <View style={styles.pieContainer}>
                    <View style={styles.pieBase} />
                    <View style={styles.pieOverlay} />
                    <Text style={styles.pieCenter}>Macros</Text>
                  </View>
                  <View style={{ width: "100%" }}>
                    <View style={styles.row}>
                      <Text style={styles.calLabel}>Calories eaten</Text>
                      <Text style={styles.calValue}>{caloriesEaten}</Text>
                    </View>
                    <View style={styles.progressBarBg}>
                      <View style={[styles.progressBarFill, { width: `${Math.min(100, (caloriesEaten / user.dailyCalorieGoal) * 100)}%` }]} />
                    </View>
                    <View style={styles.row}>
                      <Text style={styles.calLabel}>Remaining</Text>
                      <Text style={remainingCalories < 0 ? styles.overGoal : styles.remaining}>{remainingCalories}</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.card}>
                  <View style={styles.row}>
                    <Ionicons name="water" size={24} color="#60A5FA" />
                    <Text style={[styles.sectionTitle, { marginVertical: 0, marginLeft: 8 }]}>Water intake</Text>
                  </View>
                  <Text style={styles.waterAmount}>{waterIntake} ml / {recommendedWater} ml</Text>
                  <TouchableOpacity style={styles.waterBtn} onPress={addWater}>
                    <Text style={styles.waterBtnText}>+ 250 ml</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.macroRow}>
                  {["Carbs", "Protein", "Fat"].map((m) => (
                    <View key={m} style={styles.macroBox}>
                      <Text style={styles.macroLabel}>{m}</Text>
                      <Text style={styles.macroValue}>{macros[m.toLowerCase()]}g</Text>
                    </View>
                  ))}
                </View>
              </>
            )}

            {/* Food Log */}
            {currentTab === "Food Log" && (
              <>
                <Text style={styles.sectionTitle}>Manual food entry</Text>
                <View style={styles.card}>
                  <TextInput style={styles.input} placeholder="Food name" value={newFoodName} onChangeText={setNewFoodName} />
                  <TextInput style={styles.input} placeholder="Calories (kcal)" value={newFoodCals} onChangeText={setNewFoodCals} keyboardType="numeric" />
                  <View style={styles.triRow}>
                    <TextInput style={styles.triInput} placeholder="Carbs g" value={newFoodCarbs} onChangeText={setNewFoodCarbs} keyboardType="numeric" />
                    <TextInput style={styles.triInput} placeholder="Protein g" value={newFoodProtein} onChangeText={setNewFoodProtein} keyboardType="numeric" />
                    <TextInput style={styles.triInput} placeholder="Fat g" value={newFoodFat} onChangeText={setNewFoodFat} keyboardType="numeric" />
                  </View>
                  <TouchableOpacity style={styles.btn} onPress={addFoodEntry}>
                    <Text style={styles.btnText}>Add meal</Text>
                  </TouchableOpacity>
                </View>

                {foodEntries.map((item) => (
                  <View key={item.id} style={styles.entryCard}>
                    <View>
                      <Text style={styles.entryName}>{item.name}</Text>
                      <Text style={styles.entryTime}>{item.time}</Text>
                    </View>
                    <View style={{ alignItems: "flex-end" }}>
                      <Text style={styles.entryCals}>{item.calories} kcal</Text>
                      <TouchableOpacity onPress={() => deleteFoodEntry(item.id, item.calories)}>
                        <Text style={styles.deleteText}>Delete</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </>
            )}

            {/* Fridge */}
            {currentTab === "Fridge" && (
              <>
                <Text style={styles.sectionTitle}>Digital Fridge</Text>
                <View style={styles.card}>
                  <TextInput style={styles.input} placeholder="Item name (e.g. Eggs)" value={newFridgeItem} onChangeText={setNewFridgeItem} />
                  <TextInput style={styles.input} placeholder="Expiry Date (YYYY-MM-DD)" value={newFridgeExpiry} onChangeText={setNewFridgeExpiry} />
                  <TouchableOpacity style={styles.btn} onPress={addFridgeItem}>
                    <Text style={styles.btnText}>Add to Fridge</Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.sectionTitle}>Current Stock</Text>
                {fridgeItems.map((item) => (
                  <View key={item.id} style={styles.fridgeCard}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemName}>{item.name}</Text>
                      <Text style={styles.dateText}>Bought: {item.bought}</Text>
                      <Text style={[styles.dateText, { color: "#EF4444" }]}>Expires: {item.expiry}</Text>
                    </View>
                    <TouchableOpacity onPress={() => deleteFridgeItem(item.id)}>
                      <Ionicons name="trash-outline" size={20} color="#9CA3AF" />
                    </TouchableOpacity>
                  </View>
                ))}
              </>
            )}

            {/* Recipes */}
            {currentTab === "Recipes" && (
              <>
                <Text style={styles.sectionTitle}>Healthy Recipes</Text>
                <TextInput style={styles.input} placeholder="Search recipes..." value={searchRecipe} onChangeText={setSearchRecipe} />
                <View style={styles.filterRow}>
                  {["All types", "Breakfast", "Lunch", "Dinner"].map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[styles.filterBtn, filterType === type && styles.filterBtnActive]}
                      onPress={() => setFilterType(type)}
                    >
                      <Text style={[styles.filterText, filterType === type && styles.filterTextActive]}>{type}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
                {filteredRecipes.map((r) => (
                  <View key={r.id} style={styles.recipeCard}>
                    <Text style={styles.recipeName}>{r.name}</Text>
                    <Text style={styles.recipeDetail}>{r.time} • {r.cals} kcal</Text>
                    <Text style={styles.recipeType}>{r.type}</Text>
                  </View>
                ))}
              </>
            )}

            {/* Profile */}
            {currentTab === "Profile" && (
              <>
                <View style={styles.profileHeader}>
                  <Ionicons name="person-circle" size={100} color="#6366F1" />
                  <Text style={styles.userName}>{user.name}</Text>
                </View>

                <View style={styles.statsGrid}>
                  <View style={styles.statBox}>
                    <Text style={styles.statLabel}>Weight</Text>
                    <TextInput
                      style={styles.statInput}
                      value={String(user.weight)}
                      keyboardType="numeric"
                      onChangeText={(v) => updateUser({ ...user, weight: parseFloat(v) || 0 })}
                    />
                    <Text style={styles.unit}>kg</Text>
                  </View>
                  <View style={styles.statBox}>
                    <Text style={styles.statLabel}>Height</Text>
                    <TextInput
                      style={styles.statInput}
                      value={String(user.height)}
                      keyboardType="numeric"
                      onChangeText={(v) => updateUser({ ...user, height: parseFloat(v) || 0 })}
                    />
                    <Text style={styles.unit}>cm</Text>
                  </View>
                </View>

                <Text style={styles.sectionTitle}>Goal Setting</Text>
                <View style={styles.card}>
                  <Text style={styles.label}>Target Weight (kg)</Text>
                  <TextInput
                    style={styles.input}
                    value={String(user.goalWeight)}
                    keyboardType="numeric"
                    onChangeText={(v) => updateUser({ ...user, goalWeight: parseFloat(v) || 0 })}
                  />
                  <View style={styles.goalRow}>
                    <View style={styles.estItem}>
                      <Text style={styles.estValue}>{estimatedWeeks}</Text>
                      <Text style={styles.estLabel}>Weeks</Text>
                    </View>
                    <View style={styles.estItem}>
                      <Text style={styles.estValue}>{estimatedMonths}</Text>
                      <Text style={styles.estLabel}>Months</Text>
                    </View>
                  </View>
                </View>
              </>
            )}

          </ScrollView>
        )}

        {/* Bottom Navigation */}
        <View style={styles.bottomNav}>
          {[
            { name: "Dashboard", icon: "home" },
            { name: "Food Log", icon: "restaurant" },
            { name: "Fridge", icon: "snow" },
            { name: "Recipes", icon: "book" },
            { name: "Profile", icon: "person" },
          ].map((tab) => (
            <TouchableOpacity
              key={tab.name}
              style={styles.navItem}
              onPress={() => setCurrentTab(tab.name)}
            >
              <Ionicons name={tab.icon} size={22} color={currentTab === tab.name ? "#6366F1" : "#9CA3AF"} />
              <Text style={[styles.navText, currentTab === tab.name && styles.navTextActive]}>
                {tab.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ====================== STYLES ======================
const styles = StyleSheet.create({

  safeArea: { flex: 1, backgroundColor: "#F9FAFB" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  scrollContent: { padding: 20, paddingBottom: 100 },

  header: { paddingTop: 40, paddingBottom: 16, backgroundColor: "#F3E8FF", alignItems: "center", borderBottomWidth: 1, borderBottomColor: "#E9D5FF" },
  appTitle: { fontSize: 24, fontWeight: "bold", color: "#6B46C1" },
  subtitle: { fontSize: 11, color: "#8B5CF6", marginTop: 2, textAlign: "center", paddingHorizontal: 12 },

  card: { backgroundColor: "white", padding: 20, borderRadius: 16, marginBottom: 16, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, elevation: 2 },
  entryCard: { flexDirection: "row", justifyContent: "space-between", backgroundColor: "white", padding: 15, borderRadius: 12, marginBottom: 10, alignItems: "center" },
  fridgeCard: { flexDirection: "row", justifyContent: "space-between", backgroundColor: "white", padding: 15, borderRadius: 12, marginBottom: 10, alignItems: "center" },
  recipeCard: { backgroundColor: "white", padding: 15, borderRadius: 12, marginBottom: 10 },

  input: { backgroundColor: "#F9FAFB", padding: 12, borderRadius: 10, marginBottom: 10, borderWidth: 1, borderColor: "#E5E7EB" },
  triRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 12 },
  triInput: { width: "31%", backgroundColor: "#F9FAFB", padding: 10, borderRadius: 10, borderWidth: 1, borderColor: "#E5E7EB", textAlign: "center" },

  btn: { backgroundColor: "#6366F1", padding: 15, borderRadius: 12, alignItems: "center" },
  btnText: { color: "white", fontWeight: "bold" },

  greeting: { fontSize: 26, fontWeight: "bold", color: "#111827", marginBottom: 4 },
  subGreeting: { fontSize: 16, color: "#6B7280", marginBottom: 16 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  calLabel: { color: "#6B7280" },
  calValue: { fontSize: 20, fontWeight: "bold" },
  remaining: { fontSize: 20, fontWeight: "bold", color: "#22C55E" },
  overGoal: { fontSize: 20, fontWeight: "bold", color: "#EF4444" },
  progressBarBg: { height: 10, backgroundColor: "#F3F4F6", borderRadius: 5, marginVertical: 10, overflow: "hidden" },
  progressBarFill: { height: "100%", backgroundColor: "#6366F1" },
  pieContainer: { width: 100, height: 100, borderRadius: 50, justifyContent: "center", alignItems: "center", marginBottom: 15, alignSelf: "center" },
  pieBase: { position: "absolute", width: 100, height: 100, borderRadius: 50, borderWidth: 15, borderColor: "#A5B4FC" },
  pieOverlay: { width: 70, height: 70, backgroundColor: "white", borderRadius: 35 },
  pieCenter: { position: "absolute", fontSize: 12, fontWeight: "bold", color: "#6366F1" },

  waterAmount: { fontSize: 24, fontWeight: "bold", marginVertical: 12 },
  waterBtn: { backgroundColor: "#E0F2FE", padding: 12, borderRadius: 25, alignItems: "center" },
  waterBtnText: { color: "#0369A1", fontWeight: "bold" },

  macroRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 16 },
  macroBox: { backgroundColor: "white", padding: 15, borderRadius: 12, width: "31%", alignItems: "center" },
  macroLabel: { fontSize: 12, color: "#6B7280" },
  macroValue: { fontSize: 16, fontWeight: "bold" },

  sectionTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 12, marginTop: 4 },

  entryName: { fontWeight: "600" },
  entryTime: { fontSize: 12, color: "#9CA3AF" },
  entryCals: { fontWeight: "bold", color: "#6366F1" },
  deleteText: { color: "#EF4444", fontSize: 12 },

  itemName: { fontSize: 16, fontWeight: "bold" },
  dateText: { fontSize: 12, color: "#6B7280", marginTop: 2 },

  filterRow: { flexDirection: "row", marginBottom: 15, flexWrap: "wrap" },
  filterBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, marginRight: 8, marginBottom: 6, backgroundColor: "#F3F4F6" },
  filterBtnActive: { backgroundColor: "#6366F1" },
  filterText: { fontSize: 12 },
  filterTextActive: { color: "white" },
  recipeName: { fontWeight: "600", fontSize: 16 },
  recipeDetail: { color: "#6B7280", marginTop: 4 },
  recipeType: { color: "#6366F1", fontSize: 12, marginTop: 4 },

  profileHeader: { alignItems: "center", marginVertical: 20 },
  userName: { fontSize: 22, fontWeight: "bold", marginTop: 8 },
  statsGrid: { flexDirection: "row", justifyContent: "space-between", marginBottom: 20 },
  statBox: { backgroundColor: "white", padding: 15, borderRadius: 15, width: "47%", alignItems: "center" },
  statLabel: { fontSize: 12, color: "#6B7280", marginBottom: 5 },
  statInput: { width: 70, height: 45, fontSize: 22, fontWeight: "bold", color: "#111827", textAlign: "center", borderWidth: 1, borderColor: "#D1D5DB", borderRadius: 10, backgroundColor: "#F9FAFB" },
  unit: { fontSize: 10, color: "#9CA3AF", marginTop: 2 },
  label: { fontSize: 14, color: "#374151", marginBottom: 8 },
  goalRow: { flexDirection: "row", justifyContent: "space-around", borderTopWidth: 1, borderTopColor: "#F3F4F6", paddingTop: 15, marginTop: 8 },
  estItem: { alignItems: "center" },
  estValue: { fontSize: 20, fontWeight: "bold", color: "#6366F1" },
  estLabel: { fontSize: 12, color: "#6B7280" },

  bottomNav: { flexDirection: "row", height: 70, backgroundColor: "white", borderTopWidth: 1, borderTopColor: "#F3F4F6", paddingBottom: 10 },
  navItem: { flex: 1, justifyContent: "center", alignItems: "center" },
  navText: { fontSize: 10, color: "#9CA3AF", marginTop: 4 },
  navTextActive: { color: "#6366F1", fontWeight: "bold" },
});