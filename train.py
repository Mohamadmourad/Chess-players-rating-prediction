import pandas
import xgboost as xgb
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import mean_absolute_error, mean_squared_error
import numpy as np
import pickle

df = pandas.read_csv('playersData.csv')
df.drop(columns=["Fide Id","name","title", "trainer title ", "birth year"], inplace=True)

# replacing the age 2025 with the average age
average_age = int(df[df["age"] != 2025]["age"].mean())
df.loc[df["age"] == 2025, "age"] = average_age

# replacing the classical rating 0 with the average classical rating per federation
df["classical rating"] = df.groupby("federation ")["classical rating"].transform(
    lambda x: x.replace(0, int(x[x != 0].mean()) if (x != 0).any() else 0)
)

# same for rapid rating
df["rapid rating"] = df.groupby("federation ")["rapid rating"].transform(
    lambda x: x.replace(0, int(x[x != 0].mean()) if (x != 0).any() else 0)
)

# same for blitz rating
df["blitz rating"] = df.groupby("federation ")["blitz rating"].transform(
    lambda x: x.replace(0, int(x[x != 0].mean()) if (x != 0).any() else 0)
)

# Encode federation column
le_federation = LabelEncoder()
le_gender = LabelEncoder()
df["federation_encoded"] = le_federation.fit_transform(df["federation "])
df["gender_encoded"] = le_gender.fit_transform(df["gender"])

# Prepare features and target
X = df[["federation_encoded", "age", "gender_encoded"]]
y = df["classical rating"]

# Split data
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Train XGBoost model
model = xgb.XGBRegressor(n_estimators=1000, learning_rate=0.1, max_depth=5, random_state=42, )
model.fit(X_train, y_train)

test_score = model.score(X_test, y_test)

print(f"Test R² Score: {test_score:.4f}")

# Save the model and label encoders
with open('chess_rating_model.pkl', 'wb') as f:
    pickle.dump({
        'model': model,
        'federation_encoder': le_federation,
        'gender_encoder': le_gender
    }, f)

print("Model saved as chess_rating_model.pkl")