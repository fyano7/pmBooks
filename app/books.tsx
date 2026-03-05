import { useState } from "react";
import { Alert, Image, View } from "react-native";
import { Text, Appbar, Card, Portal, Dialog, TextInput, Button } from "react-native-paper";
import * as ImagePicker from 'expo-image-picker';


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
        <View
          style={{
            padding: 8,
            gap: 12,
            flexDirection: "row",
            justifyContent: "space-between",
          }}
        >
          <Card
            style={{
              width: "48%",
              padding: 8,
              marginBottom: 12,
            }}
          >
            <Card.Cover
              source={{
                uri: "data:image/jpeg;base64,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",
              }}
            />

            <View style={{ marginTop: 8, marginBottom: 4 }}>
              Laskar Pelangi
              <Text style={{ fontSize: 11, color: "#666" }}>
                by Andrea Hirata - Fiksi - 2008
              </Text>
              <Text style={{ fontSize: 11, color: "#666", marginTop: 6 }}>
                DESKRIPSI
              </Text>
            </View>
          </Card>
        </View>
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
                                          
                    <Text style={{textAlign: "center"}}>Ga ada gambar</Text>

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
            <Button onPress={() => {}} mode="text">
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