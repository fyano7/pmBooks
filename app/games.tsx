import { useEffect, useState } from "react";
import { Alert, FlatList, Image, View } from "react-native";
import {
  Text,
  Appbar,
  Card,
  Portal,
  Dialog,
  TextInput,
  Button,
} from "react-native-paper";
import * as ImagePicker from "expo-image-picker";
import * as SQLite from "expo-sqlite";

type Game = {
  id: number;
  title: string;
  platform: string;
  status: string;
  rating: string;
  description: string;
  image: string;
};


const db = SQLite.openDatabaseSync("games.db", {
  useNewConnection: true,
});

export default function GamesPage() {
  const [visible, setVisible] = useState(false); 
  const [games, setGames] = useState<Game[]>([]);
  const [gameId, setGameId] = useState<number | null>(null);

  const [formData, setFormData] = useState<Omit<Game, "id">>({
    image: "",
    title: "",
    platform: "",
    status: "",
    rating: "",
    description: "",
  });

  async function initDatabase() {
    await db.execAsync(`CREATE TABLE IF NOT EXISTS games (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      platform TEXT,
      status TEXT,
      rating TEXT,
      description TEXT,
      image TEXT
    )`);
  }

// ngambil data
  async function getGames() {
    const result = await db.getAllAsync<Game>("SELECT * FROM games");
    setGames(result);
  }

  useEffect(() => {
    initDatabase();
    getGames();
  }, []);

  async function pickImage() {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert("Izin ditolak", "Kasih akses galeri dulu");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [3, 4],
        quality: 0.8,
      });

      console.log("RESULT:", result); 

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const uri = result.assets[0].uri;

        setFormData((prev) => ({
          ...prev,
          image: uri,
        }));
      }
    } catch (error) {
      console.log("IMAGE ERROR:", error);
      Alert.alert("Error", "Gagal ambil gambar");
    }
  }

  // CREATE
  async function saveGame() {
    if (!formData.title) {
      Alert.alert("Error", "Nama game wajib diisi");
      return;
    }

    await db.runAsync(
      `INSERT INTO games (title, platform, status, rating, description, image)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        formData.title,
        formData.platform,
        formData.status,
        formData.rating,
        formData.description,
        formData.image,
      ],
    );

    await getGames();
    setVisible(false);
    setGameId(null);

    setFormData({
      image: "",
      title: "",
      platform: "",
      status: "",
      rating: "",
      description: "",
    });
  }

  function handleEditGame(game: Game) {
    setGameId(game.id);
    setFormData({
      image: game.image,
      title: game.title,
      platform: game.platform,
      status: game.status,
      rating: game.rating,
      description: game.description,
    });
    setVisible(true);
  }

  async function handleSaveEdit() {
    if (!gameId) return;

    await db.runAsync(
      `UPDATE games SET title=?, platform=?, status=?, rating=?, description=?, image=? WHERE id=?`,
      [
        formData.title,
        formData.platform,
        formData.status,
        formData.rating,
        formData.description,
        formData.image,
        gameId,
      ],
    );

    await getGames();
    setVisible(false);
    setGameId(null);
  }

  async function deleteGame(id: number) {
    await db.runAsync(`DELETE FROM games WHERE id=?`, [id]);
    await getGames();
  }

  return (
    <View style={{ flex: 1 }}>
      <Appbar.Header>
        <Appbar.Content title="Game CRUD Farel" />
        <Appbar.Action
          icon="plus"
          onPress={() => {
            setGameId(null); 
            setFormData({
              image: "",
              title: "",
              platform: "",
              status: "",
              rating: "",
              description: "",
            });
            setVisible(true);
          }}
        />
      </Appbar.Header>

      <FlatList
        data={games}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        columnWrapperStyle={{ gap: 10, paddingHorizontal: 8 }}
        renderItem={({ item }) => (
          <Card style={{ width: "48%", marginBottom: 10 }}>
            <Card.Cover source={{ uri: item.image }} />

            <View style={{ padding: 8 }}>
              <Text>{item.title}</Text>

              <Text style={{ fontSize: 11, color: "#666" }}>
                {item.platform} • {item.status}
              </Text>

              <Text style={{ fontSize: 11 }}>⭐ {item.rating}</Text>

              <View style={{ flexDirection: "row", gap: 6, marginTop: 8 }}>
                <Button onPress={() => handleEditGame(item)}>Edit</Button>
                <Button onPress={() => deleteGame(item.id)}>Delete</Button>
              </View>
            </View>
          </Card>
        )}
      />

      <Portal>
        <Dialog visible={visible} onDismiss={() => setVisible(false)}>
          <Dialog.Title>{gameId ? "Edit Game" : "Tambah Game"}</Dialog.Title>

          <Dialog.Content>
            <Button
              onPress={pickImage}
              mode="contained"
              style={{ marginBottom: 10 }}
            >
              Pilih Gambar
            </Button>

            <TextInput
              placeholder="Nama Game"
              value={formData.title}
              onChangeText={(text) => setFormData({ ...formData, title: text })}
              style={{ marginBottom: 10 }}
            />

            <TextInput
              placeholder="Platform (PC, PS, dll)"
              value={formData.platform}
              onChangeText={(text) =>
                setFormData({ ...formData, platform: text })
              }
              style={{ marginBottom: 10 }}
            />

            <TextInput
              placeholder="Status (Playing / Completed / Wishlist)"
              value={formData.status}
              onChangeText={(text) =>
                setFormData({ ...formData, status: text })
              }
              style={{ marginBottom: 10 }}
            />

            <TextInput
              placeholder="Rating (1-10)"
              value={formData.rating}
              onChangeText={(text) =>
                setFormData({ ...formData, rating: text })
              }
              style={{ marginBottom: 10 }}
            />

            <TextInput
              placeholder="Deskripsi"
              multiline
              value={formData.description}
              onChangeText={(text) =>
                setFormData({ ...formData, description: text })
              }
              style={{ marginBottom: 10 }}
            />
          </Dialog.Content>

          <Dialog.Actions>
            <Button onPress={gameId ? handleSaveEdit : saveGame}>Simpan</Button>
            <Button onPress={() => setVisible(false)}>Batal</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}
