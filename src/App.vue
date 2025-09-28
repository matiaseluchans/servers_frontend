<template>
  <v-app>
    <v-main class="app-background">
      <v-container fluid class="pa-6">
        <v-row>
          <v-col cols="12">
            <div class="header-section">
              <h1 class="text-h3 font-weight-bold mb-2 text-white">
                <v-icon large color="white" class="mr-3">mdi-server-network</v-icon>
                Administración de Servidores
              </h1>
              <p class="text-subtitle-1 text-white opacity-75">
                Gestiona y organiza tus servidores de forma intuitiva
              </p>
            </div>

            <v-card class="stats-card mb-6" elevation="4">
              <v-card-text class="pa-4">
                <v-row align="center" justify="space-between">
                  <v-col cols="auto">
                    <div class="d-flex align-center">
                      <v-icon color="primary" class="mr-2">mdi-server</v-icon>
                      <div>
                        <div class="text-h6 font-weight-bold">{{ servers.length }}</div>
                        <div class="text-caption text-medium-emphasis">
                          Servidores activos
                        </div>
                      </div>
                    </div>
                  </v-col>
                  <v-col cols="auto">
                    <v-btn
                      color="primary"
                      @click="showDialog = true"
                      size="large"
                      class="add-button"
                    >
                      <v-icon start>mdi-plus</v-icon>
                      Agregar Servidor
                    </v-btn>
                  </v-col>
                </v-row>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>

        <v-row v-if="servers.length > 0">
          <v-col cols="12">
            <div class="d-flex align-center mb-4">
              <v-icon color="info" class="mr-2">mdi-drag</v-icon>
              <span class="text-body-1 text-medium-emphasis">
                Arrastra y suelta para reorganizar los servidores
              </span>
            </div>

            <draggable
              v-model="servers"
              @end="onDragEnd"
              item-key="id"
              class="servers-grid"
              ghost-class="drag-ghost"
              chosen-class="drag-chosen"
            >
              <template #item="{ element: server }">
                <v-card class="server-card" elevation="2" :class="{ dragging: drag }">
                  <div class="card-header pb-3">
                    <div class="action-buttons">
                      <v-btn
                        icon
                        @click="editServer(server)"
                        color="primary"
                        variant="flat"
                        size="small"
                        class="action-btn"
                      >
                        <v-icon>mdi-pencil</v-icon>
                        <v-tooltip activator="parent" location="top"
                          >Editar servidor</v-tooltip
                        >
                      </v-btn>
                      <v-btn
                        icon
                        @click="deleteServer(server.id)"
                        color="error"
                        variant="flat"
                        size="small"
                        class="action-btn"
                      >
                        <v-icon>mdi-delete</v-icon>
                        <v-tooltip activator="parent" location="top"
                          >Eliminar servidor</v-tooltip
                        >
                      </v-btn>
                    </div>
                  </div>

                  <v-img
                    :src="getImageUrl(server.image)"
                    height="200"
                    cover
                    class="server-image"
                    :gradient="imageGradient"
                  >
                    <template v-slot:placeholder>
                      <div class="image-placeholder">
                        <v-icon size="64" color="grey-lighten-1">mdi-server</v-icon>
                      </div>
                    </template>
                  </v-img>

                  <v-card-title class="px-4 pt-4 pb-2 server-title">
                    {{ server.host }}
                  </v-card-title>

                  <v-card-text class="px-4 pb-3">
                    <div class="server-info">
                      <div class="info-item">
                        <v-icon small color="primary" class="mr-1">mdi-ip-network</v-icon>
                        <span class="info-label">IP:</span>
                        <span class="info-value">{{ server.ip }}</span>
                      </div>
                      <div class="info-item mt-2">
                        <v-icon small color="primary" class="mr-1">mdi-text</v-icon>
                        <span class="info-label">Descripción:</span>
                        <span class="info-value description-text">{{
                          server.description
                        }}</span>
                      </div>
                    </div>
                  </v-card-text>

                  <v-card-actions class="px-4 pb-4">
                    <v-spacer></v-spacer>
                    <v-chip size="small" variant="outlined" color="grey">
                      ID: {{ server.id }}
                    </v-chip>
                  </v-card-actions>
                </v-card>
              </template>
            </draggable>
          </v-col>
        </v-row>

        <v-row v-else>
          <v-col cols="12">
            <v-card class="empty-state" elevation="2">
              <v-card-text class="text-center pa-8">
                <v-icon size="64" color="grey-lighten-2" class="mb-4"
                  >mdi-server-off</v-icon
                >
                <h3 class="text-h5 mb-2">No hay servidores configurados</h3>
                <p class="text-body-1 text-medium-emphasis mb-4">
                  Comienza agregando tu primer servidor para gestionar tu infraestructura
                </p>
                <v-btn color="primary" @click="showDialog = true" size="large">
                  <v-icon start>mdi-plus</v-icon>
                  Agregar Primer Servidor
                </v-btn>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>

        <v-dialog v-model="showDialog" max-width="700px" persistent scrollable>
          <v-card class="dialog-card">
            <v-card-title class="dialog-header">
              <v-icon color="white" class="mr-2">
                {{ editingServer ? "mdi-pencil" : "mdi-plus" }}
              </v-icon>
              <span class="text-h5 font-weight-bold">
                {{ editingServer ? "Editar" : "Agregar" }} Servidor
              </span>
              <v-spacer></v-spacer>
            </v-card-title>

            <v-card-text class="pa-6">
              <v-form ref="form" v-model="valid" lazy-validation>
                <div
                  v-if="imagePreview"
                  class="image-preview-section text-center mb-6 mx-12"
                >
                  <v-card variant="outlined" class="border-0">
                    <v-card-text class="pa-0">
                      <div v-if="processingImage" class="processing-overlay">
                        <v-progress-circular
                          indeterminate
                          color="primary"
                          size="48"
                        ></v-progress-circular>
                        <div class="ml-3 text-body-1">Redimensionando imagen...</div>
                      </div>
                      <v-img
                        v-else
                        :src="imagePreview"
                        max-height="200"
                        max-width="200"
                        contain
                        class="mx-auto mb-2"
                      ></v-img>
                      <v-chip color="success" variant="flat" size="small">
                        <v-icon small class="mr-1">mdi-check</v-icon>
                        Vista previa - 300x300 px
                      </v-chip>
                    </v-card-text>
                  </v-card>
                </div>

                <v-file-input
                  v-model="form.image"
                  label="Imagen del servidor"
                  prepend-icon="mdi-image"
                  append-icon="mdi-information"
                  :hint="
                    editingServer
                      ? 'Dejar vacío para mantener la imagen actual'
                      : 'Se requiere imagen 300x300 px'
                  "
                  persistent-hint
                  accept="image/jpg, image/jpeg, image/gif, image/png"
                  @update:modelValue="onImageChange"
                  :error-messages="imageErrors"
                  show-size
                  clearable
                  variant="outlined"
                  class="mb-4"
                ></v-file-input>

                <v-text-field
                  v-model="form.host"
                  label="Nombre del host"
                  prepend-icon="mdi-desktop-classic"
                  required
                  :rules="[(v) => !!v || 'El nombre del host es requerido']"
                  variant="outlined"
                  class="mb-4"
                ></v-text-field>

                <v-text-field
                  v-model="form.ip"
                  label="Dirección IP"
                  prepend-icon="mdi-ip-network"
                  required
                  :rules="ipRules"
                  variant="outlined"
                  class="mb-4"
                ></v-text-field>

                <v-textarea
                  v-model="form.description"
                  label="Descripción del servidor"
                  prepend-icon="mdi-text"
                  counter="200"
                  maxlength="200"
                  :rules="[
                    (v) => !!v || 'La descripción es requerida',
                    (v) => (v && v.length <= 200) || 'Máximo 200 caracteres',
                  ]"
                  variant="outlined"
                  rows="3"
                  auto-grow
                ></v-textarea>
              </v-form>
            </v-card-text>

            <v-card-actions class="pa-6 pt-0">
              <v-spacer></v-spacer>
              <v-btn color="grey" variant="text" @click="closeDialog" size="large">
                Cancelar
              </v-btn>
              <v-btn
                color="primary"
                variant="flat"
                @click="saveServer"
                :disabled="!valid"
                :loading="loading"
                size="large"
                class="save-button"
              >
                <v-icon start>{{
                  editingServer ? "mdi-content-save" : "mdi-check"
                }}</v-icon>
                {{ editingServer ? "Actualizar" : "Guardar" }}
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>

        <v-snackbar
          v-model="snackbar.visible"
          :color="snackbar.color"
          :timeout="4000"
          location="top right"
          elevation="8"
        >
          <div class="d-flex align-center">
            <v-icon class="mr-3">{{ getSnackbarIcon(snackbar.color) }}</v-icon>
            <span class="text-body-1">{{ snackbar.message }}</span>
          </div>
          <template v-slot:actions>
            <v-btn
              variant="text"
              @click="snackbar.visible = false"
              :color="snackbar.color === 'error' ? 'white' : undefined"
            >
              Cerrar
            </v-btn>
          </template>
        </v-snackbar>

        <v-dialog v-model="confirmDeleteDialog" max-width="400px">
          <v-card>
            <v-card-title class="text-h6">Confirmar eliminación</v-card-title>
            <v-card-text>
              ¿Está seguro de que desea eliminar el servidor "<strong>{{
                serverToDelete?.host
              }}</strong
              >"? Esta acción no se puede deshacer.
            </v-card-text>
            <v-card-actions>
              <v-spacer></v-spacer>
              <v-btn color="grey" variant="text" @click="confirmDeleteDialog = false">
                Cancelar
              </v-btn>
              <v-btn
                color="error"
                variant="flat"
                @click="confirmDelete"
                :loading="deleteLoading"
              >
                Eliminar
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>
      </v-container>
    </v-main>
  </v-app>
</template>

<script>
import { serverService } from "./services/api";
import draggable from "vuedraggable";

export default {
  name: "App",
  components: {
    draggable,
  },
  data() {
    return {
      servers: [],
      showDialog: false,
      editingServer: null,
      valid: false,
      loading: false,
      deleteLoading: false,
      confirmDeleteDialog: false,
      serverToDelete: null,
      imagePreview: null,
      drag: false,
    
      snackbar: {
        visible: false,
        message: "",
        color: "success",
      },
      form: {
        image: null,
        host: "",
        ip: "",
        description: "",
      },
      imageErrors: [],
      ipRules: [
        (v) => !!v || "La dirección IP es requerida",
        (v) =>
          /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/.test(
            v
          ) || "Formato IPv4 inválido",
      ],
      imageGradient: "to bottom, rgba(0,0,0,0.1), rgba(0,0,0,0.3)",
      processingImage: false,
    };
  },
  async mounted() {
    await this.loadServers();
  },
  methods: {
    
    showToast(message, type = "success") {
      this.snackbar.message = message;
      this.snackbar.color = type;
      this.snackbar.visible = true;
    },

    getSnackbarIcon(type) {
      const icons = {
        success: "mdi-check-circle",
        error: "mdi-alert-circle",
        warning: "mdi-alert",
        info: "mdi-information",
      };
      return icons[type] || "mdi-information";
    },

    async loadServers() {
      try {
        this.showToast("Cargando servidores...", "info");
        this.servers = await serverService.getAll();
        this.showToast(
          `Se cargaron ${this.servers.length} servidores correctamente`,
          "success"
        );
      } catch (error) {
        console.error("Error loading servers:", error);
        this.showToast("Error al cargar los servidores. Intente nuevamente.", "error");
      }
    },

    getImageUrl(imagePath) {
      if (!imagePath) return "/placeholder-300x300.png";
      if (imagePath.startsWith("http")) return imagePath;

      const BASE_URL = import.meta.env.VITE_API_BASE_URL;

      return BASE_URL + `/storage/${imagePath}`;
    },

    
    resizeImage(file) {
      return new Promise((resolve, reject) => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        const img = new Image();

        img.onload = () => {
          
          canvas.width = 300;
          canvas.height = 300;

          // Calcular dimensiones para mantener proporción y centrar
          const aspectRatio = img.width / img.height;
          let drawWidth, drawHeight, offsetX, offsetY;

          if (aspectRatio > 1) {
            
            drawHeight = 300;
            drawWidth = 300 * aspectRatio;
            offsetX = (300 - drawWidth) / 2;
            offsetY = 0;
          } else {
           
            drawWidth = 300;
            drawHeight = 300 / aspectRatio;
            offsetX = 0;
            offsetY = (300 - drawHeight) / 2;
          }

          
          ctx.fillStyle = "#f5f5f5"; // Color de fondo
          ctx.fillRect(0, 0, 300, 300);
          ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);

          // Convertir a blob
          canvas.toBlob(
            (blob) => {
              if (blob) {
                // Crear nuevo archivo con el blob
                const resizedFile = new File([blob], file.name, {
                  type: "image/jpeg", // Convertir siempre a JPEG para consistencia
                  lastModified: Date.now(),
                });
                resolve(resizedFile);
              } else {
                reject(new Error("Error al redimensionar la imagen"));
              }
            },
            "image/jpeg",
            0.85
          ); // Calidad 85%
        };

        img.onerror = () => reject(new Error("Error al cargar la imagen"));
        img.src = URL.createObjectURL(file);
      });
    },
    async onImageChange(files) {
      this.imageErrors = [];
      this.imagePreview = null;
      this.processingImage = false;

     
      if (this.imagePreview) {
        URL.revokeObjectURL(this.imagePreview);
      }

      let selectedFile = null;

      if (files === null) {
        this.form.image = null;
        return;
      } else if (Array.isArray(files)) {
        selectedFile = files.length > 0 ? files[0] : null;
      } else {
        selectedFile = files;
      }

      if (!selectedFile) {
        this.form.image = null;
        return;
      }

      if (!(selectedFile instanceof File)) {
        this.imageErrors.push("El archivo seleccionado no es válido");
        this.form.image = null;
        return;
      }

      // Validar tipo de archivo
      const validTypes = [
        "image/jpeg",
        "image/jpg",
        "image/gif",
        "image/png",
        "image/webp",
      ];
      if (!validTypes.includes(selectedFile.type)) {
        this.imageErrors.push(
          `Formato no válido. Solo se permiten imágenes JPG, JPEG, GIF, PNG o WebP.`
        );
        this.form.image = null;
        return;
      }

      // Validar tamaño (máximo 10MB)
      if (selectedFile.size > 10 * 1024 * 1024) {
        this.imageErrors.push("La imagen no debe exceder los 10MB de tamaño.");
        this.form.image = null;
        return;
      }

      this.processingImage = true;

      try {
        // Procesar imagen (validar y redimensionar si es necesario)
        const processedFile = await this.processImage(selectedFile);
        this.form.image = processedFile;

        // Crear vista previa
        this.imagePreview = URL.createObjectURL(processedFile);
      } catch (error) {
        console.error("Error procesando imagen:", error);
        if (!this.imageErrors.length) {
          this.imageErrors.push("Error al procesar la imagen. Intente con otra.");
        }
        this.form.image = null;
      } finally {
        this.processingImage = false;
      }
    },
    // Nuevo método para procesar la imagen
    async processImage(file) {
      return new Promise((resolve, reject) => {
        const img = new Image();

        img.onload = async () => {
          const currentWidth = img.width;
          const currentHeight = img.height;

       
          if (currentWidth === 300 && currentHeight === 300) {
      
            this.showToast(
              "La imagen cumple con las dimensiones requeridas (300x300px)",
              "success"
            );
            resolve(file);
            return;
          }

        
          this.showToast(
            `Redimensionando imagen de ${currentWidth}x${currentHeight}px a 300x300px`,
            "info"
          );

          try {
            // Redimensionar la imagen
            const resizedFile = await this.resizeImage(file);
            this.showToast(
              "Imagen redimensionada automáticamente a 300x300px",
              "success"
            );
            resolve(resizedFile);
          } catch (resizeError) {
            console.error("Error en redimensionamiento:", resizeError);
            this.imageErrors.push(
              `La imagen debe ser de 300x300px. Tamaño actual: ${currentWidth}x${currentHeight}px`
            );
            reject(resizeError);
          }
        };

        img.onerror = () => {
          reject(new Error("Error al cargar la imagen para validación"));
        };

        img.src = URL.createObjectURL(file);
      });
    },

    validateImageDimensions(file) {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          if (img.width !== 300 || img.height !== 300) {
            this.imageErrors.push(
              `La imagen debe tener exactamente 300x300 píxeles. Tamaño actual: ${img.width}x${img.height}px`
            );
          } else {
            this.showToast("La imagen cumple con las dimensiones requeridas", "success");
          }
          URL.revokeObjectURL(img.src);
          resolve();
        };
        img.onerror = () => {
          this.imageErrors.push("Error al procesar la imagen para validación.");
          resolve();
        };
        img.src = URL.createObjectURL(file);
      });
    },

    editServer(server) {
      this.editingServer = server;
      this.form = {
        image: null,
        host: server.host,
        ip: server.ip,
        description: server.description,
      };
      this.imagePreview = this.getImageUrl(server.image);
      this.showDialog = true;
      this.showToast(`Editando servidor: ${server.host}`, "info");
    },

    closeDialog() {
      this.showDialog = false;
      this.editingServer = null;
      this.form = {
        image: null,
        host: "",
        ip: "",
        description: "",
      };
      this.imagePreview = null;
      this.imageErrors = [];
      if (this.$refs.form) {
        this.$refs.form.reset();
      }
    },

    async saveServer() {
      if (!this.$refs.form.validate() || this.imageErrors.length > 0) {
        this.showToast(
          "Por favor, corrija los errores en el formulario antes de guardar.",
          "error"
        );
        return;
      }

      this.loading = true;

      try {
        const formData = new FormData();
        formData.append("host", this.form.host.trim());
        formData.append("ip", this.form.ip.trim());
        formData.append("description", this.form.description.trim());

        // Manejo de la imagen
        if (this.form.image) {
          let imageFile = null;

          if (Array.isArray(this.form.image)) {
            imageFile = this.form.image[0];
          } else if (this.form.image instanceof File) {
            imageFile = this.form.image;
          }

          if (imageFile instanceof File) {
            formData.append("image", imageFile);
          }
        }

        if (this.editingServer) {
          await serverService.update(this.editingServer.id, formData);
          this.showToast(
            `Servidor "${this.form.host}" actualizado correctamente`,
            "success"
          );
        } else {
          await serverService.create(formData);
          this.showToast(`Servidor "${this.form.host}" creado exitosamente`, "success");
        }

        await this.loadServers();
        this.closeDialog();
      } catch (error) {
        console.error("Error saving server:", error);

        if (error.response?.status === 422) {
          const errors = error.response.data.errors;
          Object.values(errors)
            .flat()
            .forEach((msg) => {
              this.showToast(msg, "error");
            });
        } else if (error.response?.data?.message) {
          this.showToast(error.response.data.message, "error");
        } else {
          this.showToast(
            this.editingServer
              ? "Error al actualizar el servidor"
              : "Error al crear el servidor",
            "error"
          );
        }
      } finally {
        this.loading = false;
      }
    },

    deleteServer(id) {
      const server = this.servers.find((s) => s.id === id);
      if (server) {
        this.serverToDelete = server;
        this.confirmDeleteDialog = true;
      }
    },

    async confirmDelete() {
      if (!this.serverToDelete) return;

      this.deleteLoading = true;

      try {
        await serverService.delete(this.serverToDelete.id);
        this.showToast(
          `Servidor "${this.serverToDelete.host}" eliminado correctamente`,
          "success"
        );
        await this.loadServers();
      } catch (error) {
        console.error("Error deleting server:", error);
        this.showToast("Error al eliminar el servidor", "error");
      } finally {
        this.deleteLoading = false;
        this.confirmDeleteDialog = false;
        this.serverToDelete = null;
      }
    },

    async onDragEnd() {
      try {
        const serverIds = this.servers.map((server) => server.id);
        await serverService.reorder(serverIds);
        this.showToast("Orden de servidores actualizado correctamente", "success");
      } catch (error) {
        console.error("Error reordering servers:", error);
        this.showToast("Error al actualizar el orden de los servidores", "error");
        await this.loadServers();
      }
    },
  },

  // Limpiar URLs creadas con createObjectURL
  beforeUnmount() {
    if (this.imagePreview) {
      URL.revokeObjectURL(this.imagePreview);
    }
  },
};
</script>
 