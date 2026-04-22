import PropTypes from 'prop-types';

import React, {useState} from 'react';


import { Panel, PanelHeader, Header, Button, Group, Cell, Div, Avatar, Banner, Image, ViewWidth, Tabbar, TabbarItem, List} from '@vkontakte/vkui';

import { Icon28DonateCircleFillYellow, Icon28UsersOutline, Icon28UserCircleOutline, Icon28Square4Outline  } from '@vkontakte/icons';

const SwapPage = ({ id, go }) => {

	return (
	<Panel id={id}>

	</Panel>
	)};

    SwapPage.propTypes = {
        id: PropTypes.string.isRequired,
        go: PropTypes.func.isRequired,
    };
    
    export default SwapPage;