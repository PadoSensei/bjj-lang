import React from 'react';
import { render } from '@testing-library/react-native';
import { NativeWindProbe } from '../../src/components/ui/NativeWindProbe';

describe('NativeWind toolchain (UI-2)', () => {
  it('renders a component that uses className without crashing', () => {
    const { getByTestId, getByText } = render(<NativeWindProbe />);
    expect(getByTestId('nativewind-probe')).toBeTruthy();
    expect(getByText('NativeWind OK')).toBeTruthy();
  });
});
