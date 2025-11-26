import cv2 as cv
import numpy as np

## 2.1 Charger, afficher et enregistrer une image
# Charger l'image
# img = cv.imread('soleil-heureux.png')  # Remplacez 'image.jpg' par le nom de votre image

# if img is None:
#     print("Erreur : image non trouvée.")
# else:
#     # Afficher l'image
#     cv.imshow('Image couleur', img)
#     cv.waitKey(0)
#     cv.destroyAllWindows()

#     # Sauvegarder en couleur
#     cv.imwrite('image_couleur.jpg', img)

#     # Convertir en niveaux de gris
#     gray = cv.cvtColor(img, cv.COLOR_BGR2GRAY)
#     cv.imshow('Image niveaux de gris', gray)
#     cv.waitKey(0)
#     cv.destroyAllWindows()

#     # Sauvegarder en niveaux de gris
#     cv.imwrite('image_gris.jpg', gray)


## 2.2 Lire et visionner une vidéo
# Charger la vidéo
# cap = cv.VideoCapture('soleil-dansant.mp4')  # Remplacez par le nom de votre fichier vidéo

# if not cap.isOpened():
#     print("Erreur : vidéo non trouvée ou impossible à ouvrir.")
# else:
#     while True:
#         ret, frame = cap.read()
#         if not ret:
#             break  # Fin de la vidéo

#         cv.imshow('Lecture vidéo', frame)
#         if cv.waitKey(25) & 0xFF == ord('q'):
#             break  # Quitter si 'q' est pressé

#     cap.release()
#     cv.destroyAllWindows()


## 2.3 Lire et visionner le flux de la caméra
# Ouvrir le flux vidéo de la caméra (généralement l'index 0)
# cap = cv.VideoCapture(0)

# if not cap.isOpened():
#     print("Erreur : impossible d'accéder à la caméra.")
# else:
#     while True:
#         ret, frame = cap.read()
#         if not ret:
#             print("Erreur lors de la lecture du flux vidéo.")
#             break

#         cv.imshow('Flux caméra', frame)
#         if cv.waitKey(25) & 0xFF == ord('q'):
#             break  # Quitter si 'q' est pressé

#     cap.release()
#     cv.destroyAllWindows()


## 2.4 Fonctions de traitements d’images
# 1. Charger une image en couleurs
# img = cv.imread('soleil-heureux.png')  # Remplacez par votre image
# if img is None:
#     print("Erreur : image non trouvée.")
#     exit()

# cv.imshow('Image couleur', img)
# cv.waitKey(0)

# # 2. Ajuster le niveau de quantification (réduction du nombre de couleurs)
# quantized = (img // 64) * 64  # 4 niveaux par canal
# cv.imshow('Quantification', quantized)
# cv.waitKey(0)

# # 3. Ajouter du bruit gaussien
# noise = np.random.normal(0, 25, img.shape).astype(np.uint8)
# noisy_img = cv.add(img, noise)
# cv.imshow('Bruit gaussien', noisy_img)
# cv.waitKey(0)

# # 4. Calculer les contours (Canny)
# gray = cv.cvtColor(img, cv.COLOR_BGR2GRAY)
# edges = cv.Canny(gray, 100, 200)
# cv.imshow('Contours Canny', edges)
# cv.waitKey(0)

# # 5. Dilatation morphologique
# kernel = np.ones((5, 5), np.uint8)
# dilated = cv.dilate(edges, kernel, iterations=1)
# cv.imshow('Dilatation', dilated)
# cv.waitKey(0)

# # 6. Erosion
# eroded = cv.erode(dilated, kernel, iterations=1)
# cv.imshow('Erosion', eroded)
# cv.waitKey(0)

# # 7. Changer la taille de l’image
# resized = cv.resize(img, (img.shape[1] // 2, img.shape[0] // 2))
# cv.imshow('Resize', resized)
# cv.waitKey(0)

# # 8. Découper l’image (crop)
# cropped = img[50:200, 100:300]  # exemple de découpe
# cv.imshow('Crop', cropped)
# cv.waitKey(0)

# cv.destroyAllWindows()


## 2.5 Dessiner des formes simples : cercle, ligne, rectangle, texte
# 1. Créer une image noire 512x512 avec 3 canaux (uint8)
# img = np.zeros((512, 512, 3), dtype=np.uint8)

# # 2. Colorier une partie en bleu (par exemple, une bande horizontale)
# img[100:200, :] = [255, 0, 0]  # Bleu en BGR

# # 3. Dessiner une ligne
# cv.line(img, (0, 0), (511, 511), (0, 255, 0), 5)  # Vert, épaisseur 5

# # 4. Dessiner un rectangle
# cv.rectangle(img, (100, 300), (400, 400), (0, 0, 255), 3)  # Rouge, épaisseur 3

# # 5. Dessiner un cercle plein
# cv.circle(img, (256, 256), 50, (255, 55, 200), -1)  # Jaune, rempli

# # 6. Ajouter un texte
# cv.putText(img, 'Louise', (10, 500), cv.FONT_HERSHEY_SIMPLEX, 2, (255, 255, 255), 3)

# # 7. Afficher l'image
# cv.imshow('Formes', img)
# cv.waitKey(0)
# cv.destroyAllWindows()


## 2.6 Réaliser un dessin
# Créer une image blanche 256x256
# img = np.zeros((256, 256, 3), dtype=np.uint8)
# img[:] = (240, 240, 240)  # Fond gris clair

# # Dessiner les cercles concentriques (cible)
# cv.circle(img, (128, 128), 100, (50, 50, 50), -1)    # Noir
# cv.circle(img, (128, 128), 80, (255, 255, 255), -1)  # Blanc
# cv.circle(img, (128, 128), 60, (0, 0, 0), -1)        # Noir
# cv.circle(img, (128, 128), 40, (0, 165, 255), -1)    # Orange
# cv.circle(img, (128, 128), 20, (0, 0, 255), -1)      # Rouge

# score = 0
# base_img = img.copy()  # Sauvegarder l'image de base

# def get_score(x, y):
#     # Calculer la distance au centre
#     dist = np.sqrt((x - 128)**2 + (y - 128)**2)
#     if dist <= 20:
#         return 10
#     elif dist <= 40:
#         return 8
#     elif dist <= 60:
#         return 6
#     elif dist <= 80:
#         return 4
#     elif dist <= 100:
#         return 2
#     else:
#         return 0

# def mouse_callback(event, x, y, flags, param):
#     global score, img, base_img
#     if event == cv.EVENT_LBUTTONDOWN:
#         score = get_score(x, y)
#         img = base_img.copy()
#         # Marquer le point de clic
#         cv.circle(img, (x, y), 3, (0, 255, 0), -1)
#         cv.putText(img, f'Score: {score}', (10, 30), cv.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2)
#         cv.imshow('Cible', img)

# cv.namedWindow('Cible')
# cv.setMouseCallback('Cible', mouse_callback)

# while True:
#     cv.imshow('Cible', img)
#     key = cv.waitKey(20) & 0xFF
#     if key == 27:  # Quitter avec Echap
#         break
#     # Vérifier si la fenêtre a été fermée
#     if cv.getWindowProperty('Cible', cv.WND_PROP_VISIBLE) < 1:
#         break

# cv.destroyAllWindows()


## Gestion des evenements
## 3.1 Gérer les événements de la souris

# Afficher la liste des événements disponibles
# events = [i for i in dir(cv) if 'EVENT' in i]
# print(events)

# drawing = False
# mode = True  # True: rectangle, False: cercle
# ix, iy = -1, -1

# def draw_shape(event, x, y, flags, param):
#     global ix, iy, drawing, mode, img
#     # Double-clic : dessine un cercle bleu (fonctionalité du code draw_circle)
#     if event == cv.EVENT_LBUTTONDBLCLK:
#         cv.circle(img, (x, y), 10, (255, 0, 0), -1)
#         cv.imshow('image', img)
#     # Début du dessin
#     elif event == cv.EVENT_LBUTTONDOWN:
#         drawing = True
#         ix, iy = x, y
#     # Dessin en cours
#     elif event == cv.EVENT_MOUSEMOVE:
#         if drawing:
#             temp = img.copy()
#             if mode:
#                 cv.rectangle(temp, (ix, iy), (x, y), (0, 255, 0), -1)
#             else:
#                 radius = int(np.hypot(x - ix, y - iy))
#                 cv.circle(temp, (ix, iy), radius, (255, 0, 0), -1)
#             cv.imshow('image', temp)
#     # Fin du dessin
#     elif event == cv.EVENT_LBUTTONUP:
#         drawing = False
#         if mode:
#             cv.rectangle(img, (ix, iy), (x, y), (0, 255, 0), -1)
#         else:
#             radius = int(np.hypot(x - ix, y - iy))
#             cv.circle(img, (ix, iy), radius, (255, 0, 0), -1)
#         cv.imshow('image', img)

# img = np.zeros((512, 512, 3), np.uint8)
# cv.namedWindow('image')
# cv.setMouseCallback('image', draw_shape)

# while True:
#     cv.imshow('image', img)
#     k = cv.waitKey(1) & 0xFF
#     if k == ord('m'):
#         mode = not mode  # Change le mode rectangle/cercle
#     elif k == ord('q') or cv.getWindowProperty('image', cv.WND_PROP_VISIBLE) < 1:
#         break

# cv.destroyAllWindows()


## 3.2 Créer des trackbars
# def nothing(x):
#     pass

# # Créer une image noire
# img = np.zeros((300, 512, 3), np.uint8)
# cv.namedWindow('Trackbars')

# # Créer les trackbars pour R, G, B
# cv.createTrackbar('R', 'Trackbars', 0, 255, nothing)
# cv.createTrackbar('G', 'Trackbars', 0, 255, nothing)
# cv.createTrackbar('B', 'Trackbars', 0, 255, nothing)
# # Trackbar interrupteur (0 = OFF, 1 = ON)
# cv.createTrackbar('ON/OFF', 'Trackbars', 0, 1, nothing)

# while True:
#     # Lire les positions des trackbars
#     r = cv.getTrackbarPos('R', 'Trackbars')
#     g = cv.getTrackbarPos('G', 'Trackbars')
#     b = cv.getTrackbarPos('B', 'Trackbars')
#     s = cv.getTrackbarPos('ON/OFF', 'Trackbars')

#     if s == 0:
#         img[:] = 0  # Noir si OFF
#     else:
#         img[:] = [b, g, r]  # Affiche la couleur choisie

#     cv.imshow('Trackbars', img)
#     if cv.waitKey(1) & 0xFF == 27 or cv.getWindowProperty('Trackbars', cv.WND_PROP_VISIBLE) < 1:
#         break

# cv.destroyAllWindows()


## 3.3 Paint
# def nothing(x):
#     pass

# # Créer une image blanche
# img = np.ones((512, 512, 3), np.uint8) * 255
# drawing = False
# ix, iy = -1, -1

# # Fenêtre principale
# cv.namedWindow('Paint')

# # Trackbars pour R, G, B et rayon
# cv.createTrackbar('R', 'Paint', 0, 255, nothing)
# cv.createTrackbar('G', 'Paint', 0, 255, nothing)
# cv.createTrackbar('B', 'Paint', 0, 255, nothing)
# cv.createTrackbar('Rayon', 'Paint', 5, 50, nothing)

# def paint(event, x, y, flags, param):
#     global drawing, ix, iy, img
#     r = cv.getTrackbarPos('R', 'Paint')
#     g = cv.getTrackbarPos('G', 'Paint')
#     b = cv.getTrackbarPos('B', 'Paint')
#     rayon = cv.getTrackbarPos('Rayon', 'Paint')
#     color = (b, g, r)
#     if event == cv.EVENT_LBUTTONDOWN:
#         drawing = True
#         ix, iy = x, y
#         cv.circle(img, (x, y), rayon, color, -1)
#     elif event == cv.EVENT_MOUSEMOVE:
#         if drawing:
#             cv.circle(img, (x, y), rayon, color, -1)
#     elif event == cv.EVENT_LBUTTONUP:
#         drawing = False
#         cv.circle(img, (x, y), rayon, color, -1)

# cv.setMouseCallback('Paint', paint)

# while True:
#     cv.imshow('Dessin', img)
#     if cv.waitKey(1) & 0xFF == 27 or cv.getWindowProperty('Paint', cv.WND_PROP_VISIBLE) < 1:
#         break

# cv.destroyAllWindows()