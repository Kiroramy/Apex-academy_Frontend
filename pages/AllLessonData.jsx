import React, { useEffect, useState, useContext } from "react";
import { Text, StyleSheet, View } from "react-native";
import axios from "axios";
import AuthContext from "../context/AuthContext";

export default function AllLessonData({ route }) {
  const [lessonData, setLessonData] = useState([]);
  const { authTokens } = useContext(AuthContext);
  const { purchase_id } = route.params;

  useEffect(() => {
    const fetchLessonData = async () => {
      const response = await axios.get(
        `http://192.168.1.100:8000/api/lesson-data/${purchase_id}`,
        {
          headers: {
            Authorization: `Bearer ${authTokens.access_token}`,
          },
        }
      );
      setLessonData(response.data);
    };

    fetchLessonData();
  }, []);

  return (
    <View>
      <Text> textInComponent </Text>
    </View>
  );
}

const styles = StyleSheet.create({});
