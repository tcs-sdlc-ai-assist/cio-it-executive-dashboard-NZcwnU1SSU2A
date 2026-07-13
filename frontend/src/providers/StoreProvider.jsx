'use client';

import React from 'react';
import PropTypes from 'prop-types';
import { Provider } from 'react-redux';
import store from '../store/store';

/**
 * StoreProvider component that wraps the application with the Redux store provider.
 * Marked as a client component for Next.js App Router compatibility.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children - Child components to wrap with the Redux Provider
 * @returns {React.ReactElement} Provider-wrapped children
 */
const StoreProvider = ({ children }) => {
  return (
    <Provider store={store}>
      {children}
    </Provider>
  );
};

StoreProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export default StoreProvider;