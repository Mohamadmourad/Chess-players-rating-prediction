# Chess Rating Prediction 🏆♟️

A machine learning project that predicts FIDE classical chess ratings based on player demographics (federation, age, and gender) using XGBoost regression.

![Python](https://img.shields.io/badge/Python-3.8+-blue.svg)
![scikit-learn](https://img.shields.io/badge/scikit--learn-1.0+-orange.svg)
![XGBoost](https://img.shields.io/badge/XGBoost-2.0+-green.svg)

## Overview

This project uses machine learning to predict a chess player's classical rating based on three key features:
- **Federation** (country/chess federation)
- **Age**
- **Gender**

The model is trained on real FIDE player data and achieves reliable predictions using an XGBoost regression model.

## Features

- **Data Collection**: Automated scraping of FIDE player data
- **Machine Learning Model**: XGBoost regressor trained on player demographics
- **Trained Model Export**: Serialized model ready for deployment

## Project Structure

```
chess-rating-prediction/
├── dataExtraction/          # Data scraping scripts (Node.js)
│   ├── main.js             # Main scraper script
│   ├── constants.js        # Configuration constants
│   └── package.json        # Node.js dependencies
├── playersData.csv         # Raw FIDE player data
├── train.py                # Model training script
├── chess_rating_model.pkl  # Trained model (XGBoost + encoders)
└── README.md               # This file
```

## Installation

### Prerequisites

- Python 3.8 or higher
- Node.js (for data extraction)
- pip (Python package manager)

### Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/chess-rating-prediction.git
   cd chess-rating-prediction
   ```

2. **Install Python dependencies**
   ```bash
   pip install pandas xgboost scikit-learn numpy
   ```

3. **For data extraction**
   ```bash
   cd dataExtraction
   npm install
   ```

## Usage

### Training the Model

To train the model:

```bash
python train.py
```

This will:
- Load data from `playersData.csv`
- Clean and preprocess the data
- Train an XGBoost model
- Save the model to `chess_rating_model.pkl`
- Display the R² score on the test set

### Using the Trained Model

```python
import pickle
import numpy as np

# Load the model and encoders
with open('chess_rating_model.pkl', 'rb') as f:
    data = pickle.load(f)
    model = data['model']
    federation_encoder = data['federation_encoder']
    gender_encoder = data['gender_encoder']

# Make a prediction
federation = "USA"
age = 25
gender = "Male"

# Encode inputs
federation_encoded = federation_encoder.transform([federation])[0]
gender_encoded = gender_encoder.transform([gender])[0]

# Predict
features = np.array([[federation_encoded, age, gender_encoded]])
predicted_rating = model.predict(features)[0]

print(f"Predicted Rating: {round(predicted_rating)}")
```

## Model Details

### Features Used
1. **Federation** (encoded): Player's chess federation (200+ countries)
2. **Age**: Player's age in years
3. **Gender** (encoded): Male or Female

### Target Variable
- **Classical Rating**: FIDE classical chess rating

### Model Architecture
- **Algorithm**: XGBoost Regressor
- **Hyperparameters**:
  - n_estimators: 1000
  - learning_rate: 0.1
  - max_depth: 5
  - random_state: 42

### Data Preprocessing
- Missing ages (2025) replaced with average age
- Zero ratings replaced with federation-specific averages
- Label encoding for categorical variables (federation, gender)
- 80/20 train-test split

## Data Source

Player data is sourced from FIDE (World Chess Federation) and includes:
- FIDE ID
- Player name
- Gender
- Title
- Federation
- Classical, Rapid, and Blitz ratings
- Birth year and age

The dataset contains players from 200+ chess federations worldwide.

## Performance

The model's performance is evaluated using:
- **R² Score**: Measures how well the model explains variance in ratings
- **Mean Absolute Error**: Average prediction error
- **Mean Squared Error**: Squared prediction error

Run `train.py` to see current model performance metrics.

## Technologies Used

- **Python 3.8+**: Core programming language
- **XGBoost**: Gradient boosting framework
- **scikit-learn**: Machine learning utilities and preprocessing
- **pandas**: Data manipulation and analysis
- **NumPy**: Numerical computing
- **Node.js**: Runtime for data scraping scripts

## Model File Contents

The `chess_rating_model.pkl` file contains:
```python
{
    'model': XGBRegressor,              # Trained XGBoost model
    'federation_encoder': LabelEncoder, # Encoder for federations
    'gender_encoder': LabelEncoder      # Encoder for gender
}
```

## Future Improvements

- [ ] Add more features (title, trainer status, rating history)
- [ ] Implement ensemble methods
- [ ] Add rapid and blitz rating predictions
- [ ] Feature importance analysis
- [ ] Cross-validation for better generalization
- [ ] Hyperparameter tuning with grid search

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is open source and available under the [MIT License](LICENSE).

## Acknowledgments

- FIDE for providing player rating data
- XGBoost development team
- scikit-learn community

---

**Note**: This project is for educational purposes. Player data is publicly available from FIDE's official website.
