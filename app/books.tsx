import { useEffect, useState } from "react";
import { Alert, FlatList, Image, View } from "react-native";
import { Text, Appbar, Card, Portal, Dialog, TextInput, Button } from "react-native-paper";
import * as ImagePicker from 'expo-image-picker';

import * as SQLite from "expo-sqlite";

const db = SQLite.openDatabaseSync("books.db", {
  useNewConnection: true,
});


export default function BooksPage() {
    const [visible, setVisible] = useState(false);
    const [formData, setFormData] = useState({
        image: "",
        title: "",
        author: "",
        category: "",
        year: "",
        description: "",
    });
  const [books, setBooks] = useState<any[]>([]);
  const [bookId, setBookId] = useState(null);
  
  async function initDatabase() {
    try {
      await db.execAsync(`CREATE TABLE IF NOT EXISTS books (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        author TEXT NOT NULL,
        category TEXT,
        year TEXT,
        description TEXT,
        image TEXT
      )`);
    } catch (error) {
      Alert.alert("Error", "Gagal menginisialisasi database");
    }
  }

  useEffect(() => {
    initDatabase();
  });

    async function pickImage() {
        try {
            const result = await ImagePicker.launchImageLibraryAsync({
              mediaTypes: ["images"],
              allowsEditing: true,
              aspect: [3, 4],
              quality: 0.8,
            });
            if (!result.canceled) {
                setFormData({ ...formData, image: result.assets[0].uri });
            }
        } catch (error) {
            Alert.alert("Error", "Gagal memilih gambar");
        }
  }
  
  async function SaveBook() {
    if (!formData.title || !formData.author) {
      Alert.alert("Error", "Judul dan Penulis wajib diisi");
      return;
    }

    try {
      await db.runAsync(`INSERT INTO books (title, author, category, year, description, image) VALUES (?, ?, ?, ?, ?, ?)`,
        [formData.title, formData.author, formData.category, formData.year, formData.description, formData.image]
      );
      const newBook = {
        id: Date.now(),
        title: formData.title,
        author: formData.author,
        category: formData.category,
        year: formData.year,
        description: formData.description,
        image: formData.image,
      };
      setBooks([...books, newBook]);

       setFormData({
         image: "",
         title: "",
         author: "",
         category: "",
         year: "",
         description: "",
       });
      
    } catch (error) {
      Alert.alert("Error", "Gagal menyimpan buku");
    }
  }

  async function handleSaveEdit() {
    try { await db.runAsync(`UPDATE books SET title = ?, author = ?, category = ?, year = ?, description = ?, image = ? WHERE id = ?`,
        [formData.title, formData.author, formData.category, formData.year, formData.description, formData.image, bookId]
    );
      
      const updatedBooks = books.map((book) =>
        book.id === bookId ? { ...book, ...formData } : book
      );

      setBooks(updatedBooks);
      setVisible(false);

    } catch (error) {
      Alert.alert("Error", "Gagal menyimpan perubahan buku");
    }
  }

  async function handleEditBook(book: any) {
    setBookId(book.id);
    setFormData({
      image: book.image,
      title: book.title,
      author: book.author,
      category: book.category,
      year: book.year,
      description: book.description,
    });
    setVisible(true);
  }

  async function deleteBook(id: number) {
    try {
      await db.runAsync(`DELETE FROM books WHERE id = ?`, [id]);
      const filteredBooks = books.filter((book) => book.id !== id);
      setBooks(filteredBooks);
    } catch (error) {
      Alert.alert("Error", "Gagal menghapus buku");
    }
  }

  return (
    <View>
      <Appbar.Header>
        <Appbar.Content title="Books" />
        <Appbar.Action
          icon="plus"
          onPress={() => {
            setVisible(true);
          }}
        />
      </Appbar.Header>

      <View>
        <FlatList
          data={books}
          keyExtractor={(item) => item.id.toString()}
          columnWrapperStyle={{ justifyContent: "space-between", gap: 12 }}
          renderItem={({ item }) => (
            <Card
              style={{
                width: "48%",
                padding: 8,
                marginBottom: 12,
              }}
            >
              <Card.Cover
                source={{
                  uri: item.image,
                }}
              />

              <View style={{ marginTop: 8, marginBottom: 4 }}>
                {item.title}
                <Text style={{ fontSize: 11, color: "#666" }}>
                  {item.author} - {item.category} {item.year}
                </Text>
                <Text style={{ fontSize: 11, color: "#666", marginTop: 6 }}>
                  {item.description}
                </Text>
              </View>

              <View style={{ flexDirection: "row", gap: 8, marginBottom: 18 }}>
                <Button mode="contained" onPress={()  => handleEditBook (item)}>edit</Button>

                <Button mode="contained" onPress={() => {deleteBook(item.id)}}>delete</Button>
              </View>
            </Card>
          )}
        />

        <View
          style={{
            padding: 8,
            gap: 12,
            flexDirection: "row",
            justifyContent: "space-between",
          }}
        ></View>
      </View>

      <Portal>
        <Dialog
          visible={visible}
          onDismiss={() => {
            setVisible(false);
          }}
        >
          <Dialog.Title>Tambah Buku</Dialog.Title>
          <Dialog.Content>
            <View style={{ marginBottom: 16 }}>
              <View style={{ alignItems: "center" }}>
                {formData.image ? (
                  <View
                    style={{
                      width: 120,
                      height: 160,
                      backgroundColor: "#f0f0f0",
                      overflow: "hidden",
                      borderRadius: 8,
                      marginBottom: 8,
                    }}
                  >
                    <Image
                      source={{ uri: formData.image }}
                      style={{ width: "100%", height: "100%" }}
                      resizeMode="cover"
                    />
                  </View>
                ) : (
                  <View
                    style={{
                      width: 120,
                      height: 160,
                      backgroundColor: "#f0f0f0",
                      overflow: "hidden",
                      borderRadius: 8,
                      marginBottom: 8,
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <Text style={{ textAlign: "center" }}>Ga ada gambar</Text>
                  </View>
                )}
              </View>
              <Button
                onPress={pickImage}
                mode="contained"
                style={{ marginBottom: 12 }}
              >
                Pilih gambar
              </Button>
              <TextInput
                placeholder="Judul Buku"
                mode="outlined"
                onChangeText={(text) =>
                  setFormData({ ...formData, title: text })
                }
                value={formData.title}
                style={{ marginBottom: 12 }}
              />

              <TextInput
                placeholder="Penulis"
                mode="outlined"
                onChangeText={(text) =>
                  setFormData({ ...formData, author: text })
                }
                value={formData.author}
                style={{ marginBottom: 12 }}
              />

              <TextInput
                placeholder="Tahun Terbit"
                mode="outlined"
                keyboardType="number-pad"
                onChangeText={(text) =>
                  setFormData({ ...formData, year: text })
                }
                value={formData.year}
                style={{ marginBottom: 12 }}
              />

              <TextInput
                placeholder="Kategori"
                mode="outlined"
                onChangeText={(text) =>
                  setFormData({ ...formData, category: text })
                }
                value={formData.category}
                style={{ marginBottom: 12 }}
              />
              <TextInput
                placeholder="Deskripsi"
                mode="outlined"
                multiline
                onChangeText={(text) =>
                  setFormData({ ...formData, description: text })
                }
                value={formData.description}
                style={{ marginBottom: 12 }}
              />
            </View>
          </Dialog.Content>

          <Dialog.Actions>
            <Button
              onPress={() => {
                if (bookId) {
                  handleSaveEdit();
                } else {
                  SaveBook();
                }
              }}
              mode="text"
            >
              Simpan
            </Button>
            <Button
              onPress={() => {
                setVisible(false);
              }}
              mode="text"
            >
              Batal
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}