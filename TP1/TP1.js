const images = ['apple.jpg', 'orange.jpg', 'car.png', 'shapes.png'];


// 🔧 Initialisation
// Vérifie qu'OpenCV.js est chargé
// Lance les 4 exercices quand la bibliothèque est prête
function onOpenCvReady() {
    console.log('OpenCV.js chargé');
    // Attendre que cv soit vraiment disponible
    if (typeof cv !== 'undefined' && cv.Mat) {
        processAllImages();
        processImageFusion();
        processColorDetection();
        processShapeDetection();
    } else {
        setTimeout(onOpenCvReady, 100);
    }
}

// Exercice 1 : Détection de contours
// Pour chaque image (apple, orange, car, shapes) :
// Original : affiche l'image brute
// Prewitt : détecte les contours avec noyaux simples 3x3
// Sobel : détecte les contours avec pondération gaussienne
// Canny : détecteur multi-étapes (plus précis)
// Longest Contour : trouve et dessine le contour le plus long en vert
// Algorithme :
// Conversion en niveaux de gris
// Application des filtres de gradient
// cv.findContours() pour trouver tous les contours
// cv.arcLength() pour mesurer leur longueur
function processAllImages() {
    const tbody = document.querySelector('#resultTable tbody');
    
    images.forEach((imagePath, index) => {
        const row = document.createElement('tr');
        
        // Créer les cellules pour chaque traitement
        ['original', 'prewitt', 'sobel', 'canny', 'longest_contour'].forEach(type => {
            const cell = document.createElement('td');
            const canvas = document.createElement('canvas');
            canvas.id = `${type}_${index}`;
            cell.appendChild(canvas);
            row.appendChild(cell);
        });
        
        tbody.appendChild(row);
        
        // Charger et traiter l'image
        loadAndProcessImage(imagePath, index);
    });
}

function loadAndProcessImage(imagePath, index) {
    const img = new Image();
    img.crossOrigin = 'anonymous'; // Éviter les problèmes CORS
    img.onload = function() {
        try {
            // Image originale
            displayOriginal(img, index);
            
            // Convertir en Mat OpenCV
            let src = cv.imread(img);
            let gray = new cv.Mat();
            
            // Convertir en niveaux de gris
            cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);
            
            // Appliquer les filtres
            applyPrewitt(gray, index);
            applySobel(gray, index);
            applyCanny(gray, index);
            findLongestContour(src, gray, index);
            
            // Libérer la mémoire
            src.delete();
            gray.delete();
        } catch(e) {
            console.error('Erreur traitement image:', imagePath, e);
        }
    };
    img.onerror = function() {
        console.error('Erreur chargement:', imagePath);
    };
    img.src = imagePath;
}

function displayOriginal(img, index) {
    const canvas = document.getElementById(`original_${index}`);
    const ctx = canvas.getContext('2d');
    canvas.width = img.width;
    canvas.height = img.height;
    ctx.drawImage(img, 0, 0);
}

// Filtre Prewitt : utilise des noyaux simples pour détecter les contours
function applyPrewitt(gray, index) {
    let gradX = new cv.Mat();
    let gradY = new cv.Mat();
    let dst = new cv.Mat();
    
    // Noyaux Prewitt
    let kernelX = cv.matFromArray(3, 3, cv.CV_32F, [-1, 0, 1, -1, 0, 1, -1, 0, 1]);
    let kernelY = cv.matFromArray(3, 3, cv.CV_32F, [-1, -1, -1, 0, 0, 0, 1, 1, 1]);
    
    // Appliquer les filtres
    cv.filter2D(gray, gradX, cv.CV_16S, kernelX);
    cv.filter2D(gray, gradY, cv.CV_16S, kernelY);
    
    // Combiner les gradients
    cv.addWeighted(gradX, 0.5, gradY, 0.5, 0, dst);
    cv.convertScaleAbs(dst, dst);
    
    cv.imshow(`prewitt_${index}`, dst);
    
    gradX.delete(); gradY.delete(); dst.delete();
    kernelX.delete(); kernelY.delete();
}

// Filtre Sobel : similaire à Prewitt mais avec pondération gaussienne
function applySobel(gray, index) {
    let gradX = new cv.Mat();
    let gradY = new cv.Mat();
    let dst = new cv.Mat();
    
    // Calcul des gradients avec Sobel
    cv.Sobel(gray, gradX, cv.CV_16S, 1, 0, 3);
    cv.Sobel(gray, gradY, cv.CV_16S, 0, 1, 3);
    
    // Convertir et combiner
    cv.convertScaleAbs(gradX, gradX);
    cv.convertScaleAbs(gradY, gradY);
    cv.addWeighted(gradX, 0.5, gradY, 0.5, 0, dst);
    
    cv.imshow(`sobel_${index}`, dst);
    
    gradX.delete(); gradY.delete(); dst.delete();
}

// Filtre Canny : détecteur multi-étapes (flou, gradient, suppression non-max, seuillage)
function applyCanny(gray, index) {
    let dst = new cv.Mat();
    
    // Paramètres : seuil bas = 50, seuil haut = 150
    cv.Canny(gray, dst, 50, 150);
    
    cv.imshow(`canny_${index}`, dst);
    
    dst.delete();
}

// Trouve et affiche le contour connexe le plus long
function findLongestContour(src, gray, index) {
    let edges = new cv.Mat();
    let contours = new cv.MatVector();
    let hierarchy = new cv.Mat();
    
    // Détection des contours avec Canny
    cv.Canny(gray, edges, 50, 150);
    
    // Trouver tous les contours
    cv.findContours(edges, contours, hierarchy, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE);
    
    // Trouver le contour le plus long
    let maxLength = 0;
    let longestContourIndex = -1;
    
    for (let i = 0; i < contours.size(); i++) {
        let contour = contours.get(i);
        let length = cv.arcLength(contour, true);
        if (length > maxLength) {
            maxLength = length;
            longestContourIndex = i;
        }
    }
    
    // Dessiner le contour le plus long sur l'image originale
    let result = src.clone();
    if (longestContourIndex >= 0) {
        let color = new cv.Scalar(0, 255, 0, 255); // Vert
        cv.drawContours(result, contours, longestContourIndex, color, 2);
    }
    
    cv.imshow(`longest_contour_${index}`, result);
    
    // Libérer la mémoire
    edges.delete();
    contours.delete();
    hierarchy.delete();
    result.delete();
}

// 🍎🍊 Exercice 2 : Fusion d'images 
// 3 techniques de fusion :
// 1️⃣ Fusion directe (directBlend)
// Coupe au milieu : moitié gauche = pomme, moitié droite = orange
// Aucune transition, coupure nette
// 2️⃣ Fusion pondérée (weightedBlend)
// Formule : PB(i,j) = (1-w)*PA(i,j) + w*PB(i,j)
// Zone de transition progressive de 10% au centre
// w varie de 0 (100% pomme) à 1 (100% orange)
// 3️⃣ Fusion pyramidale (pyramidBlend)
// Crée 6 niveaux de pyramides Gaussiennes (réductions successives)
// Calcule les pyramides Laplaciennes (différences entre niveaux)
// Joint moitié gauche/droite à chaque niveau
// Reconstruit l'image en remontant la pyramide
function processImageFusion() {
    const appleImg = new Image();
    const orangeImg = new Image();
    
    let appleLoaded = false;
    let orangeLoaded = false;
    
    appleImg.crossOrigin = 'anonymous';
    orangeImg.crossOrigin = 'anonymous';
    
    appleImg.onload = function() {
        appleLoaded = true;
        displayImage(appleImg, 'apple_original');
        if (orangeLoaded) performFusion(appleImg, orangeImg);
    };
    
    orangeImg.onload = function() {
        orangeLoaded = true;
        displayImage(orangeImg, 'orange_original');
        if (appleLoaded) performFusion(appleImg, orangeImg);
    };
    
    appleImg.onerror = () => console.error('Erreur chargement apple.jpg');
    orangeImg.onerror = () => console.error('Erreur chargement orange.jpg');
    
    appleImg.src = 'apple.jpg';
    orangeImg.src = 'orange.jpg';
}

function displayImage(img, canvasId) {
    const canvas = document.getElementById(canvasId);
    const ctx = canvas.getContext('2d');
    canvas.width = img.width;
    canvas.height = img.height;
    ctx.drawImage(img, 0, 0);
}

function performFusion(appleImg, orangeImg) {
    try {
        // Charger les images en Mat
        let apple = cv.imread(appleImg);
        let orange = cv.imread(orangeImg);
        
        // Redimensionner pour avoir la même taille
        let size = new cv.Size(Math.min(apple.cols, orange.cols), Math.min(apple.rows, orange.rows));
        cv.resize(apple, apple, size);
        cv.resize(orange, orange, size);
        
        // Fusion directe (sans blending)
        directBlend(apple, orange);
        
        // Fusion par pondération
        weightedBlend(apple, orange);
        
        // Fusion par pyramides
        pyramidBlend(apple, orange);
        
        apple.delete();
        orange.delete();
    } catch(e) {
        console.error('Erreur fusion:', e);
    }
}

// Fusion directe : moitié gauche = pomme, moitié droite = orange (sans transition)
function directBlend(apple, orange) {
    let result = new cv.Mat(apple.rows, apple.cols, apple.type());
    let midCol = Math.floor(apple.cols / 2);
    
    // Copier moitié gauche (pomme) et moitié droite (orange)
    for (let row = 0; row < apple.rows; row++) {
        for (let col = 0; col < apple.cols; col++) {
            for (let c = 0; c < 4; c++) { // RGBA
                if (col < midCol) {
                    // Moitié gauche = pomme
                    result.data[row * result.cols * 4 + col * 4 + c] = 
                        apple.data[row * apple.cols * 4 + col * 4 + c];
                } else {
                    // Moitié droite = orange
                    result.data[row * result.cols * 4 + col * 4 + c] = 
                        orange.data[row * orange.cols * 4 + col * 4 + c];
                }
            }
        }
    }
    
    cv.imshow('direct_blend', result);
    result.delete();
}

// Fusion par pondération : PB(i,j) = (1-w)*PA(i,j) + w*PB(i,j)
// Moitié gauche = pomme, moitié droite = orange, avec chevauchement au milieu
function weightedBlend(apple, orange) {
    let result = new cv.Mat(apple.rows, apple.cols, apple.type());
    let width = apple.cols;
    let midPoint = width / 2;
    let blendWidth = width * 0.1; // Zone de transition de 10%
    
    for (let row = 0; row < apple.rows; row++) {
        for (let col = 0; col < apple.cols; col++) {
            let weight;
            
            if (col < midPoint - blendWidth) {
                // Zone 100% pomme
                weight = 0;
            } else if (col > midPoint + blendWidth) {
                // Zone 100% orange
                weight = 1;
            } else {
                // Zone de transition
                weight = (col - (midPoint - blendWidth)) / (2 * blendWidth);
            }
            
            // Mélanger les pixels
            for (let c = 0; c < 4; c++) { // RGBA
                let applePixel = apple.data[row * apple.cols * 4 + col * 4 + c];
                let orangePixel = orange.data[row * orange.cols * 4 + col * 4 + c];
                result.data[row * result.cols * 4 + col * 4 + c] = 
                    (1 - weight) * applePixel + weight * orangePixel;
            }
        }
    }
    
    cv.imshow('weighted_blend', result);
    result.delete();
}

// Fusion par pyramides Gaussiennes et Laplaciennes
function pyramidBlend(apple, orange) {
    const levels = 6;
    
    // Créer les pyramides Gaussiennes
    let appleGaussian = [apple.clone()];
    let orangeGaussian = [orange.clone()];
    
    for (let i = 0; i < levels - 1; i++) {
        let tempApple = new cv.Mat();
        let tempOrange = new cv.Mat();
        cv.pyrDown(appleGaussian[i], tempApple);
        cv.pyrDown(orangeGaussian[i], tempOrange);
        appleGaussian.push(tempApple);
        orangeGaussian.push(tempOrange);
    }
    
    // Créer les pyramides Laplaciennes
    let appleLaplacian = [];
    let orangeLaplacian = [];
    
    for (let i = 0; i < levels - 1; i++) {
        let tempApple = new cv.Mat();
        let tempOrange = new cv.Mat();
        let expandedApple = new cv.Mat();
        let expandedOrange = new cv.Mat();
        
        cv.pyrUp(appleGaussian[i + 1], expandedApple, appleGaussian[i].size());
        cv.pyrUp(orangeGaussian[i + 1], expandedOrange, orangeGaussian[i].size());
        
        cv.subtract(appleGaussian[i], expandedApple, tempApple);
        cv.subtract(orangeGaussian[i], expandedOrange, tempOrange);
        
        appleLaplacian.push(tempApple);
        orangeLaplacian.push(tempOrange);
        
        expandedApple.delete();
        expandedOrange.delete();
    }
    
    appleLaplacian.push(appleGaussian[levels - 1].clone());
    orangeLaplacian.push(orangeGaussian[levels - 1].clone());
    
    // Joindre les moitiés (gauche = pomme, droite = orange)
    let blendedLaplacian = [];
    for (let i = 0; i < levels; i++) {
        let blended = new cv.Mat(appleLaplacian[i].rows, appleLaplacian[i].cols, appleLaplacian[i].type());
        let midCol = Math.floor(blended.cols / 2);
        
        // Copier moitié gauche (pomme) et moitié droite (orange)
        for (let row = 0; row < blended.rows; row++) {
            for (let col = 0; col < blended.cols; col++) {
                for (let c = 0; c < 4; c++) {
                    let srcData = col < midCol ? appleLaplacian[i].data : orangeLaplacian[i].data;
                    blended.data[row * blended.cols * 4 + col * 4 + c] = 
                        srcData[row * appleLaplacian[i].cols * 4 + col * 4 + c];
                }
            }
        }
        
        blendedLaplacian.push(blended);
    }
    
    // Reconstruire l'image depuis la pyramide
    let result = blendedLaplacian[levels - 1].clone();
    for (let i = levels - 2; i >= 0; i--) {
        let expanded = new cv.Mat();
        cv.pyrUp(result, expanded, blendedLaplacian[i].size());
        cv.add(expanded, blendedLaplacian[i], result);
        expanded.delete();
    }
    
    cv.imshow('pyramid_blend', result);
    
    // Libérer la mémoire
    appleGaussian.forEach(m => m.delete());
    orangeGaussian.forEach(m => m.delete());
    appleLaplacian.forEach(m => m.delete());
    orangeLaplacian.forEach(m => m.delete());
    blendedLaplacian.forEach(m => m.delete());
    result.delete();
}

// 🚗 Exercice 3 : Détection par couleur (voiture jaune)
// Pipeline :
// Convertit RGB → HSV (espace de couleur plus adapté)
// 6 trackbars interactifs pour choisir la plage HSV :
// H Min/Max (teinte : 0-179)
// S Min/Max (saturation : 0-255)
// V Min/Max (luminosité : 0-255)
// cv.inRange() crée un masque binaire (blanc = couleur détectée)
// cv.bitwise_and() applique le masque → seule la couleur reste visible
// Résultat : 4 images (RGB original, HSV, Masque, Résultat AND)
let carImageMat = null;
let carImageHSV = null;

function processColorDetection() {
    const carImg = new Image();
    carImg.crossOrigin = 'anonymous';
    
    carImg.onload = function() {
        // Afficher l'image originale
        displayImage(carImg, 'color_original');
        
        // Charger en Mat et convertir en HSV
        carImageMat = cv.imread(carImg);
        carImageHSV = new cv.Mat();
        cv.cvtColor(carImageMat, carImageHSV, cv.COLOR_RGBA2RGB);
        cv.cvtColor(carImageHSV, carImageHSV, cv.COLOR_RGB2HSV);
        
        // Afficher l'image HSV
        cv.imshow('color_hsv', carImageHSV);
        
        // Configurer les trackbars
        setupTrackbars();
        
        // Appliquer la segmentation initiale
        applyColorSegmentation();
    };
    
    carImg.onerror = () => console.error('Erreur chargement car.png');
    carImg.src = 'car.png';
}

function setupTrackbars() {
    const trackbars = ['hmin', 'smin', 'vmin', 'hmax', 'smax', 'vmax'];
    
    trackbars.forEach(id => {
        const slider = document.getElementById(id);
        const valueSpan = document.getElementById(id + '_val');
        
        slider.addEventListener('input', function() {
            valueSpan.textContent = this.value;
            applyColorSegmentation();
        });
    });
}

function applyColorSegmentation() {
    if (!carImageMat || !carImageHSV) return;
    
    // Récupérer les valeurs des trackbars
    const hMin = parseInt(document.getElementById('hmin').value);
    const sMin = parseInt(document.getElementById('smin').value);
    const vMin = parseInt(document.getElementById('vmin').value);
    const hMax = parseInt(document.getElementById('hmax').value);
    const sMax = parseInt(document.getElementById('smax').value);
    const vMax = parseInt(document.getElementById('vmax').value);
    
    // Créer les bornes MIN et MAX
    let low = new cv.Mat(carImageHSV.rows, carImageHSV.cols, carImageHSV.type(), [hMin, sMin, vMin, 0]);
    let high = new cv.Mat(carImageHSV.rows, carImageHSV.cols, carImageHSV.type(), [hMax, sMax, vMax, 255]);
    
    // Créer le masque par seuillage dans l'intervalle [MIN, MAX]
    let mask = new cv.Mat();
    cv.inRange(carImageHSV, low, high, mask);
    
    // Afficher le masque
    cv.imshow('color_mask', mask);
    
    // Appliquer l'opérateur AND logique entre l'image originale et le masque
    let result = new cv.Mat();
    cv.bitwise_and(carImageMat, carImageMat, result, mask);
    
    // Afficher le résultat
    cv.imshow('color_result', result);
    
    // Libérer la mémoire
    low.delete();
    high.delete();
    mask.delete();
    result.delete();
}

// 🔺🔷 Exercice 4 : Détection de formes géométriques
// Classification par nombre de sommets :
// 3 = Triangle
// 4 = Carré/Rectangle (teste le ratio largeur/hauteur)
// 5 = Pentagone
// 6 = Hexagone
// >6 = Cercle
function processShapeDetection() {
    const shapesImg = new Image();
    shapesImg.crossOrigin = 'anonymous';
    
    shapesImg.onload = function() {
        try {
            // a) Image originale
            displayImage(shapesImg, 'shapes_original');
            
            let src = cv.imread(shapesImg);
            let gray = new cv.Mat();
            let blurred = new cv.Mat();
            let edges = new cv.Mat();
            
            // b) Transformer en niveaux de gris
            cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);
            cv.imshow('shapes_gray', gray);
            
            // c) Réduire le bruit avec un filtre gaussien
            cv.GaussianBlur(gray, blurred, new cv.Size(5, 5), 0);
            cv.imshow('shapes_blur', blurred);
            
            // Extraire les contours avec Canny
            cv.Canny(blurred, edges, 50, 150);
            
            // d) Trouver les contours
            let contours = new cv.MatVector();
            let hierarchy = new cv.Mat();
            cv.findContours(edges, contours, hierarchy, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE);
            
            // Afficher les contours
            let contoursImage = src.clone();
            for (let i = 0; i < contours.size(); i++) {
                let color = new cv.Scalar(0, 255, 0, 255);
                cv.drawContours(contoursImage, contours, i, color, 2);
            }
            cv.imshow('shapes_contours', contoursImage);
            
            // e) Boîtes englobantes et cercles circonscrits
            let boxesImage = src.clone();
            for (let i = 0; i < contours.size(); i++) {
                let contour = contours.get(i);
                
                // Boîte englobante
                let rect = cv.boundingRect(contour);
                let point1 = new cv.Point(rect.x, rect.y);
                let point2 = new cv.Point(rect.x + rect.width, rect.y + rect.height);
                cv.rectangle(boxesImage, point1, point2, new cv.Scalar(255, 0, 0, 255), 2);
                
                // Cercle circonscrit
                let circle = cv.minEnclosingCircle(contour);
                cv.circle(boxesImage, circle.center, circle.radius, new cv.Scalar(0, 0, 255, 255), 2);
            }
            cv.imshow('shapes_boxes', boxesImage);
            
            // f) Reconnaissance des formes avec labels
            let labeledImage = src.clone();
            for (let i = 0; i < contours.size(); i++) {
                let contour = contours.get(i);
                
                // Approximation polygonale
                let approx = new cv.Mat();
                let perimeter = cv.arcLength(contour, true);
                cv.approxPolyDP(contour, approx, 0.04 * perimeter, true);
                
                // Identifier la forme selon le nombre de coins
                let vertices = approx.rows;
                let shapeName = '';
                let color = new cv.Scalar(0, 255, 0, 255);
                
                if (vertices === 3) {
                    shapeName = 'Triangle';
                } else if (vertices === 4) {
                    // Vérifier si c'est un carré ou rectangle
                    let rect = cv.boundingRect(contour);
                    let aspectRatio = rect.width / rect.height;
                    shapeName = (aspectRatio >= 0.95 && aspectRatio <= 1.05) ? 'Carré' : 'Rectangle';
                } else if (vertices === 5) {
                    shapeName = 'Pentagone';
                } else if (vertices === 6) {
                    shapeName = 'Hexagone';
                } else if (vertices > 6) {
                    // Si beaucoup de sommets, c'est probablement un cercle
                    shapeName = 'Cercle';
                }
                
                // Dessiner le contour et ajouter le label
                cv.drawContours(labeledImage, contours, i, color, 2);
                
                // Calculer le centre pour le texte
                let moments = cv.moments(contour);
                let cx = parseInt(moments.m10 / moments.m00);
                let cy = parseInt(moments.m01 / moments.m00);
                
                // Ajouter le texte
                cv.putText(labeledImage, shapeName, new cv.Point(cx - 30, cy), 
                          cv.FONT_HERSHEY_SIMPLEX, 0.5, new cv.Scalar(255, 255, 0, 255), 2);
                
                approx.delete();
            }
            cv.imshow('shapes_labeled', labeledImage);
            
            // Libérer la mémoire
            src.delete();
            gray.delete();
            blurred.delete();
            edges.delete();
            contours.delete();
            hierarchy.delete();
            contoursImage.delete();
            boxesImage.delete();
            labeledImage.delete();
            
        } catch(e) {
            console.error('Erreur détection formes:', e);
        }
    };
    
    shapesImg.onerror = () => console.error('Erreur chargement shapes.png');
    shapesImg.src = 'shapes.png';
}