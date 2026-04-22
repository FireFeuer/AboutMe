import PropTypes from 'prop-types';
import React, {useState, useEffect } from 'react';
import Modal from 'react-modal';
import bridge from '@vkontakte/vk-bridge';
import { Panel, PanelHeader, Header, Button, Group, Cell, SimpleCell, Div, Avatar, Banner, Image, ViewWidth, Tabbar, TabbarItem, Text, Title, List, ModalCard, ModalRoot, SplitLayout, ButtonGroup, SplitCol} from '@vkontakte/vkui';

import { Icon28DonateCircleFillYellow, Icon28UsersOutline, Icon28UserCircleOutline, Icon28Square4Outline, Icon28AppleOutline, Icon24ChevronCompactLeft  } from '@vkontakte/icons';

const AllCategories = ({ id, go, fetchedUser }) => {

  const [activeModal, setActiveModal] = useState(null);
  const [text_notification, setTextNotification] = useState('');

  const modal = (
		<ModalRoot activeModal={activeModal}>
		  <ModalCard 
			id="notification"
			onClose={() => setActiveModal(null)}
			header= {`${text_notification}`}
			actions={
			  <React.Fragment>
				<ButtonGroup mode="horizontal" stretched align="center">
				<Button mode='primary'  size="l" appearance="accent" stretched
				  onClick={() => { setActiveModal(null)}}>
				  Ок
				</Button>
				</ButtonGroup>
			  </React.Fragment>
			}
		  />
		</ModalRoot>
	  );
  
	const [text, setText] = useState('two');
  const [categories, setCategories] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [isVisibleCategories, setIsVisibleCategories] = useState(false);
  const toggleModalCategories = () => setIsVisibleCategories(!isVisibleCategories);
  const [isVisibleTemplates, setIsVisibleTemplates] = useState(true);
  const toggleModalTemplates = () => setIsVisibleTemplates(!isVisibleTemplates);

 

  const params = new URLSearchParams(window.location.search);
	const userId = params.get('vk_user_id');

  function getCategories() {
    return fetch('https://aboutmeserver.ru/category/get/')
      .then(response => response.json())
      .then(data => data.category);
  }

  function getTemplates(id) {
    
    return fetch(`https://aboutmeserver.ru/templates/${id}/`)
      .then(response => response.json())
      .then(data => {
          setTemplates(data);
          return data;
      });
  }

  function addTemplate(id_user, template_id) {
    const url = 'https://aboutmeserver.ru/addTemplate/';
    const body = JSON.stringify({ id_user, template_id });
    const options = {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${window.location.search}`,
        },
        body
    };
    return fetch(url, options)
        .then(response => {
            if (response.ok) {
                setTextNotification('Шаблон добавлен');
                return response.json();
            } else {
              setTextNotification('Этот шаблон уже есть на вашей странице');
                throw new Error(response.statusText);
            }
        })
        .catch(error => {
            console.error('Произошла ошибка:', error);
        });
  }

  function showAd() {
    bridge.send('VKWebAppShowNativeAds', { ad_format: 'interstitial' })
        .then((data) => {
            window.lastAdShown = new Date().getTime();
        })
        .catch((error) => { console.log(error); });
  } 

  function canShowAd() {
    if (!window.lastAdShown || (new Date().getTime() - window.lastAdShown > 30 * 1000)) {
        return true;
    } else {
        return false;
    }
  }

  useEffect(() => {
    history.pushState({}, '', window.location.pathname + window.location.search);
    getCategories().then(setCategories);

    // Создаем переменную для хранения функции отписки
    let bannerAdUnsubscribe;

    // Функция для показа баннерной рекламы
    const showBannerAd = () => {
      bridge.send('VKWebAppShowBannerAd', {
        banner_location: 'bottom'
      })
      .then((data) => {
        if (data.result) {
          // Если баннер успешно показан, сохраняем функцию отписки
          bannerAdUnsubscribe = data.unsubscribe;
        }
      })
      .catch((error) => {
      });
    };

    // Вызываем функцию показа баннерной рекламы
    showBannerAd();

    // Чистая функция для отписки от баннерной рекламы
    return () => {
      if (bannerAdUnsubscribe) {
        bannerAdUnsubscribe();
      }
    };
  }, []);

	return(
	<Panel id={id}>

	<Tabbar >
      <TabbarItem selected={text === 'one'} onClick={go} data-to="mypage" text="Моя страница">
        <Icon28UserCircleOutline />
      </TabbarItem>
      <TabbarItem selected={text === 'two'} onClick={go} data-to="allcategories" text="Все шаблоны">
        <Icon28Square4Outline />
      </TabbarItem>
      <TabbarItem selected={text === 'three'}  onClick={go} data-to="friendspage" text="Друзья">
        <Icon28UsersOutline />
      </TabbarItem>
      {/* <TabbarItem selected={text === 'four'} onClick={go} data-to="premiumpage" text="Premium">
        <Icon28DonateCircleFillYellow />
      </TabbarItem> */}
    </Tabbar>


    <Panel hidden={isVisibleCategories} style={{ marginBottom: '60px'}}>
    
      <div style={{ padding: 4 }}>
        <Title style={{ marginLeft: 12 }} weight='1'>
          Выберите категорию
        </Title>
      </div>
      {categories.map(category => (
        <Banner
          key={category.id}
          size="m"
          header={category.name}
          asideMode="expand"
          onClick={() => {
            toggleModalCategories();
            toggleModalTemplates();
            getTemplates(category.id).then();
            window.scrollTo(0, 0);
            bridge.send('VKWebAppCheckNativeAds', { ad_format: 'interstitial'}); // проверка на наличие рекламы

            if (canShowAd()) {
              showAd();
            }
          }}
        />
      ))}
    </Panel >
    {fetchedUser &&
    <Panel hidden={isVisibleTemplates}>
        <Tabbar mode="horizontal" style={{ position: 'sticky', top: 0, zIndex: 100, width: "100%" }}>
          <Cell mode="horizontal" style={{ zIndex: 100, width: "100%" }} before={<Icon24ChevronCompactLeft />} onClick={() => {
            toggleModalCategories();
            toggleModalTemplates();
            window.scrollTo(0, 0);
          }}><div><Text weight="1" height='30'>Назад</Text></div></Cell>
        </Tabbar>
          <SplitLayout modal={modal} center>
            <SplitCol >
        < List style={{ marginBottom: '60px'}}>
          
        {templates.map(template => (
                  <Banner
            before={
              <Image
                size={98}
                src={`https://aboutmeserver.ru/static/images/${template.image}`}
              />
            }
            key={template.id}
            size={98}
            header={`${fetchedUser.first_name} - ${template.text}`} 
            asideMode="undefined"
            actions={   
   
              <Button onClick={() => {
                addTemplate(userId, template.id);
                setActiveModal('notification');
              }}>Добавить</Button>
           
            }
          />

        ))}
      </List>
      </SplitCol>
      </SplitLayout>
    </Panel >}
	</Panel>
	)
}

AllCategories.propTypes = {
	id: PropTypes.string.isRequired,
	go: PropTypes.func.isRequired,
  fetchedUser: PropTypes.shape({
		photo_200: PropTypes.string,
		first_name: PropTypes.string,
		last_name: PropTypes.string,
		city: PropTypes.shape({
			title: PropTypes.string,
		}),
	}),
};

export default AllCategories;
