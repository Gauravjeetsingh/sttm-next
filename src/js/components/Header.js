import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { connect } from 'react-redux';
import { Icon, SideLabeledButton, PrimaryButton, DoodleLogo } from '@sikhi-ui/core';

import TopBarSearch from './TopBarSearch';
import { setSidebarOpen } from '@/features/actions';
import { useGetUser } from '@/hooks';


const ProfileButton = () => {
  const { user } = useGetUser();
  const handleClick = () => {
    if (user) {
      window.location.href = '/user/favourite-shabads';
    } else {
      window.location.href = `${process.env.SP_API}/login/sso?redirect_url=${encodeURIComponent(window.location.origin)}`;
    }
  };

  return (
    <PrimaryButton
      variant="image"
      shape="circle"
      status={user ? 'green' : 'red'}
      onClick={handleClick}
      imageSrc='/assets/images/sttm_logo.png'
      imageAlt="Profile"
      aria-label={user ? `${user.firstname} ${user.lastname}` : 'Login'}
    />

  );
};

class Header extends React.PureComponent {
  static defaultProps = { isHome: false, location: { search: '' } };

  static propTypes = {
    defaultQuery: PropTypes.string,
    isHome: PropTypes.bool,
    isController: PropTypes.bool,
    isAng: PropTypes.bool,
    fullScreenMode: PropTypes.bool,
    location: PropTypes.shape({
      search: PropTypes.string,
    }),
    history: PropTypes.shape({ push: PropTypes.func }),
    setSidebarOpen: PropTypes.func,
    isSidebarOpen: PropTypes.bool,
  };


  render() {
    const {
      props: {
        defaultQuery,
        isHome,
        isAng,
        fullScreenMode,
        isController,
      },
    } = this;

    if (fullScreenMode) {
      return null;
    }

    if (isController) {
      return (
        <div className="top-bar no-select" id="controller-bar">
          <div className="top-bar-wrapper row controller-header">
            <div className="top-bar-title">
              <Link id="sync-logo" to="/" aria-label="back to home" />
              <span className="logo-text">
                <span className="bolder">Bani</span> Controller
              </span>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div
        id="nav-bar"
        className={`top-bar no-select ${isHome ? 'top-bar-naked' : ''}`}
      >
        <DoodleLogo height={48} width={150} />
        <TopBarSearch
          defaultQuery={defaultQuery}
          isHome={isHome}
          isAng={isAng}
          history={this.props.history}
        />
        <PrimaryButton
          variant="ghost"
          shape="circle"
          aria-label="Notifications"
          className="header-notification-btn"
        >
          <Icon name="notification" size={20} />
        </PrimaryButton>
        <ProfileButton />
        {!this.props.isSidebarOpen && (
          <SideLabeledButton
            className="header-menu-btn"
            label="Menu"
            icon={<Icon name="menu" size={20} />}
            direction="right"
            variant='filled'
            onClick={() => this.props.setSidebarOpen(true)}
          />
        )}
      </div>
    );
  }
}

const mapStateToProps = ({ isSidebarOpen }) => ({ isSidebarOpen });

const mapDispatchToProps = {
  setSidebarOpen,
};

export default connect(mapStateToProps, mapDispatchToProps)(Header);
