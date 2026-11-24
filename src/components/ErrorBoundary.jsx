import React from 'react';
import { log } from '../logger';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() { return { failed: true }; }

  componentDidCatch() { log('error', 'React component error'); }

  render() {
    if (this.state.failed) return <main role="alert">Something went wrong. Please reload the page.</main>;
    return this.props.children;
  }
}
