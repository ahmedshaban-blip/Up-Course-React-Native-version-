import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { List, useTheme, Text } from 'react-native-paper';

const SelectField = ({
  label,
  placeholder = 'اختر',
  value,
  options = [],
  getOptionLabel = (option) => option?.name || option?.label || String(option),
  getOptionValue = (option) => option?.id ?? option,
  onSelect,
  disabled = false,
}) => {
  const theme = useTheme();
  const [expanded, setExpanded] = useState(false);

  const handlePress = () => {
    if (disabled) {
      return;
    }
    setExpanded((prev) => !prev);
  };

  const handleSelect = (option) => {
    onSelect?.(option);
    setExpanded(false);
  };

  const title = value ? getOptionLabel(value) : placeholder;

  return (
    <List.Section style={styles.section}>
      <List.Accordion
        title={<Text style={[styles.label, { color: value ? theme.colors.onSurface : theme.colors.onSurfaceVariant }]}>{`${label}: ${title}`}</Text>}
        expanded={expanded}
        onPress={handlePress}
        style={[styles.accordion, disabled && styles.disabled]}
        right={(props) => <List.Icon {...props} icon={expanded ? 'chevron-up' : 'chevron-down'} />}
      >
        {options.map((option) => (
          <List.Item
            key={getOptionValue(option)}
            title={getOptionLabel(option)}
            onPress={() => handleSelect(option)}
          />
        ))}
        {options.length === 0 && <List.Item title="لا توجد بيانات" />}
      </List.Accordion>
    </List.Section>
  );
};

const styles = StyleSheet.create({
  section: {
    marginBottom: 12,
  },
  accordion: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.08)',
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.9)',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
  disabled: {
    opacity: 0.5,
  },
});

export default SelectField;
